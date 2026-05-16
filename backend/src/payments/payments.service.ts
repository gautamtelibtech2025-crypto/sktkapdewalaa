import {
  Injectable, BadRequestException, Logger, NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import Razorpay = require('razorpay');
import * as crypto from 'crypto';
import { hasValidCredentials } from '../common/utils/optional-service.util';

@Injectable()
export class PaymentsService {
  private razorpay?: Razorpay;
  private readonly logger = new Logger(PaymentsService.name);

  constructor(
    private prisma: PrismaService,
    private config: ConfigService,
  ) {
    const keyId = config.get<string>('razorpay.keyId') || '';
    const keySecret = config.get<string>('razorpay.keySecret') || '';
    if (!hasValidCredentials([keyId, keySecret])) {
      this.logger.warn('Razorpay disabled: missing credentials');
      return;
    }

    this.razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });
  }

  private assertRazorpayEnabled(): Razorpay {
    if (!this.razorpay) {
      throw new BadRequestException('Razorpay is disabled');
    }

    return this.razorpay;
  }

  // ─── Create Razorpay Order ──────────────────────────────
  async createRazorpayOrder(orderId: string, amount: number) {
    const order = await this.prisma.order.findUnique({ where: { id: orderId } });
    if (!order) throw new NotFoundException('Order not found');

    const razorpay = this.assertRazorpayEnabled();
    const razorpayOrder = await razorpay.orders.create({
      amount: Math.round(amount * 100), // Convert to paise
      currency: 'INR',
      receipt: order.orderNumber,
      notes: {
        orderId,
        orderNumber: order.orderNumber,
      },
    });

    // Store payment record
    const payment = await this.prisma.payment.create({
      data: {
        orderId,
        userId: order.userId,
        razorpayOrderId: razorpayOrder.id,
        amount,
        currency: 'INR',
        status: 'pending',
      },
    });

    return {
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      paymentId: payment.id,
      key: this.config.get('razorpay.keyId'),
    };
  }

  // ─── Verify Payment ─────────────────────────────────────
  async verifyPayment(dto: {
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
    orderId: string;
  }) {
    // Verify signature
    const razorpay = this.assertRazorpayEnabled();
    const expectedSig = crypto
      .createHmac('sha256', this.config.get<string>('razorpay.keySecret') || '')
      .update(`${dto.razorpayOrderId}|${dto.razorpayPaymentId}`)
      .digest('hex');

    if (expectedSig !== dto.razorpaySignature) {
      throw new BadRequestException('Invalid payment signature');
    }

    // Fetch payment details from Razorpay
    const rzpPayment = await razorpay.payments.fetch(dto.razorpayPaymentId);

    // Update payment record
    await this.prisma.$transaction(async (tx) => {
      await tx.payment.updateMany({
        where: { razorpayOrderId: dto.razorpayOrderId },
        data: {
          razorpayPaymentId: dto.razorpayPaymentId,
          razorpaySignature: dto.razorpaySignature,
          status: 'paid',
          method: rzpPayment.method,
          gatewayResponse: rzpPayment as any,
        },
      });

      await tx.order.update({
        where: { id: dto.orderId },
        data: {
          paymentStatus: 'paid',
          status: 'confirmed',
          statusHistory: {
            create: { status: 'confirmed', notes: 'Payment received' },
          },
        },
      });
    });

    return { success: true, paymentId: dto.razorpayPaymentId };
  }

  // ─── Initiate Refund ────────────────────────────────────
  async initiateRefund(orderId: string, amount?: number) {
    const payment = await this.prisma.payment.findFirst({
      where: { orderId, status: 'paid' },
    });

    if (!payment || !payment.razorpayPaymentId) {
      throw new NotFoundException('Payment not found or not eligible for refund');
    }

    const refundAmount = amount || Number(payment.amount);

    const razorpay = this.assertRazorpayEnabled();
    const refund = await razorpay.payments.refund(payment.razorpayPaymentId, {
      amount: Math.round(refundAmount * 100),
      notes: { orderId, reason: 'Customer requested refund' },
    });

    await this.prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: refundAmount >= Number(payment.amount) ? 'refunded' : 'partially_refunded',
        refundedAmount: refundAmount,
        refundId: refund.id,
      },
    });

    return refund;
  }

  // ─── Webhook Handler ────────────────────────────────────
  async handleWebhook(body: any, signature: string) {
    const webhookSecret = this.config.get('razorpay.webhookSecret');
    if (!hasValidCredentials([webhookSecret])) {
      throw new BadRequestException('Razorpay webhook is disabled');
    }

    const expectedSig = crypto
      .createHmac('sha256', webhookSecret)
      .update(JSON.stringify(body))
      .digest('hex');

    if (expectedSig !== signature) {
      throw new BadRequestException('Invalid webhook signature');
    }

    const { event, payload } = body;

    switch (event) {
      case 'payment.captured':
        await this.handlePaymentCaptured(payload.payment.entity);
        break;
      case 'payment.failed':
        await this.handlePaymentFailed(payload.payment.entity);
        break;
      case 'refund.created':
        await this.handleRefundCreated(payload.refund.entity);
        break;
    }

    return { received: true };
  }

  private async handlePaymentCaptured(payment: any) {
    await this.prisma.payment.updateMany({
      where: { razorpayOrderId: payment.order_id },
      data: { status: 'paid', method: payment.method },
    });
  }

  private async handlePaymentFailed(payment: any) {
    await this.prisma.payment.updateMany({
      where: { razorpayOrderId: payment.order_id },
      data: { status: 'failed', gatewayResponse: payment },
    });

    const dbPayment = await this.prisma.payment.findFirst({
      where: { razorpayOrderId: payment.order_id },
    });

    if (dbPayment) {
      await this.prisma.order.update({
        where: { id: dbPayment.orderId },
        data: { paymentStatus: 'failed', status: 'cancelled' },
      });
    }
  }

  private async handleRefundCreated(refund: any) {
    await this.prisma.payment.updateMany({
      where: { razorpayPaymentId: refund.payment_id },
      data: { refundId: refund.id, status: 'refunded' },
    });
  }
}
