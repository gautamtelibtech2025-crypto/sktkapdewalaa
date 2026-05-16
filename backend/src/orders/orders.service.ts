import {
  Injectable, NotFoundException, BadRequestException,
  ConflictException, Logger,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '@prisma/client';
import { PaymentsService } from '../payments/payments.service';
import { NotificationsService } from '../notifications/notifications.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';

@Injectable()
export class OrdersService {
  private readonly logger = new Logger(OrdersService.name);

  constructor(
    private prisma: PrismaService,
    private payments: PaymentsService,
    private notifications: NotificationsService,
    @InjectQueue('orders') private ordersQueue: Queue,
  ) {}

  async create(userId: string, dto: CreateOrderDto) {
    const orderNumber = await this.generateOrderNumber();

    // 1. Validate cart items & stock
    const cartItems = await this.validateCartItems(dto.items, dto.storeId);

    // 2. Calculate totals
    const subtotal = cartItems.reduce((sum, item) =>
      sum + Number(item.variant.price) * item.quantity, 0);

    let discountAmount = 0;
    if (dto.couponCode) {
      discountAmount = await this.applyCoupon(dto.couponCode, userId, subtotal);
    }

    const shippingAmount = this.calculateShipping(subtotal - discountAmount, dto.deliveryType);
    const taxAmount = (subtotal - discountAmount + shippingAmount) * 0.18; // 18% GST
    const totalAmount = subtotal - discountAmount + shippingAmount + taxAmount;

    // 3. Create order with transactional inventory reservation
    const order = await this.prisma.$transaction(async (tx) => {
      // Reserve inventory
      for (const item of cartItems) {
        const inventory = await tx.inventory.findFirst({
          where: {
            variantId: item.variantId,
            storeId: dto.storeId || item.storeId,
          },
        });

        if (!inventory || (inventory.quantity - inventory.reservedQty) < item.quantity) {
          throw new BadRequestException(
            `Insufficient stock for ${item.variant.product.name} — ${item.variant.size}/${item.variant.color}`,
          );
        }

        await tx.inventory.update({
          where: { id: inventory.id },
          data: { reservedQty: { increment: item.quantity } },
        });

        // Log transaction
        await tx.inventoryTransaction.create({
          data: {
            inventoryId: inventory.id,
            type: 'reservation',
            quantity: -item.quantity,
            notes: `Reserved for order`,
          },
        });
      }

      // Create order
      const newOrder = await tx.order.create({
        data: {
          orderNumber,
          userId,
          storeId: dto.storeId,
          status: 'pending',
          deliveryType: dto.deliveryType,
          paymentMethod: dto.paymentMethod,
          subtotal,
          discountAmount,
          shippingAmount,
          taxAmount,
          totalAmount,
          couponCode: dto.couponCode,
          shippingAddress: dto.shippingAddress,
          pickupStoreId: dto.pickupStoreId,
          notes: dto.notes,
          items: {
            create: cartItems.map(item => ({
              variantId: item.variantId,
              productSnapshot: {
                name: item.variant.product.name,
                slug: item.variant.product.slug,
                image: item.variant.product.media[0]?.url,
                size: item.variant.size,
                color: item.variant.color,
              },
              quantity: item.quantity,
              unitPrice: item.variant.price,
              totalPrice: Number(item.variant.price) * item.quantity,
            })),
          },
          statusHistory: {
            create: {
              status: 'pending',
              notes: 'Order created',
              changedBy: userId,
            },
          },
        },
        include: { items: true },
      });

      return newOrder;
    });

    // 4. Handle payment
    let paymentData: any = null;
    if (dto.paymentMethod === 'online') {
      paymentData = await this.payments.createRazorpayOrder(order.id, totalAmount);
    }

    // 5. Queue order confirmation
    try {
      await this.ordersQueue.add('confirm-order', {
        orderId: order.id,
        paymentMethod: dto.paymentMethod,
      }, { delay: dto.paymentMethod === 'online' ? 600000 : 0 }); // 10 min for online payment
    } catch (error) {
      this.logger.warn('Redis disabled: missing credentials');
    }

    // 6. Send notification
    await this.notifications.sendOrderNotification(userId, 'order', {
      orderId: order.id,
      orderNumber: order.orderNumber,
      status: 'pending',
    });

    return { order, payment: paymentData };
  }

  private async generateOrderNumber(): Promise<string> {
    const prefix = 'SKT';
    while (true) {
      const candidate = `${prefix}-${Date.now().toString(36).toUpperCase()}`;
      const existing = await this.prisma.order.findUnique({
        where: { orderNumber: candidate },
        select: { id: true },
      });
      if (!existing) return candidate;
    }
  }

  async findByUser(userId: string, page = 1, limit = 10) {
    const skip = (page - 1) * limit;

    const [orders, total] = await Promise.all([
      this.prisma.order.findMany({
        where: { userId },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          items: true,
          payment: { select: { status: true, method: true } },
        },
      }),
      this.prisma.order.count({ where: { userId } }),
    ]);

    return { data: orders, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  async findAllAdmin(params: {
    page?: number; limit?: number; status?: string; storeId?: string; search?: string;
  }) {
    const { page = 1, limit = 20, status, storeId, search } = params;
    const skip = (page - 1) * limit;

    const where: Prisma.OrderWhereInput = {
      ...(status && { status: status as any }),
      ...(storeId && { storeId }),
      ...(search && {
        OR: [
          { orderNumber: { contains: search, mode: 'insensitive' as any } },
          { user: { name: { contains: search, mode: 'insensitive' as any } } },
          { user: { email: { contains: search, mode: 'insensitive' as any } } },
        ],
      }),
    };

    const [orders, total] = await Promise.all([
      this.prisma.order.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { id: true, name: true, email: true, phone: true } },
          store: { select: { id: true, name: true, slug: true } },
          items: { select: { quantity: true } },
          payment: { select: { status: true, method: true } },
        },
      }),
      this.prisma.order.count({ where }),
    ]);

    return { data: orders, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  async findOne(id: string, userId?: string) {
    const order = await this.prisma.order.findFirst({
      where: { id, ...(userId && { userId }) },
      include: {
        items: {
          include: {
            variant: {
              include: {
                product: {
                  include: { media: { take: 1, orderBy: { sortOrder: 'asc' } } },
                },
              },
            },
          },
        },
        payment: true,
        store: true,
        pickupStore: true,
        statusHistory: { orderBy: { createdAt: 'asc' } },
        returns: true,
      },
    });

    if (!order) throw new NotFoundException('Order not found');
    return order;
  }

  async updateStatus(id: string, dto: UpdateOrderStatusDto, adminId: string) {
    const order = await this.prisma.order.findUnique({ where: { id } });
    if (!order) throw new NotFoundException('Order not found');

    const updated = await this.prisma.$transaction(async (tx) => {
      const updatedOrder = await tx.order.update({
        where: { id },
        data: {
          status: dto.status,
          ...(dto.trackingId && { trackingId: dto.trackingId }),
          ...(dto.trackingUrl && { trackingUrl: dto.trackingUrl }),
          ...(dto.adminNotes && { adminNotes: dto.adminNotes }),
          ...(dto.status === 'delivered' && { deliveredAt: new Date() }),
          ...(dto.status === 'cancelled' && {
            cancelledAt: new Date(),
            cancelReason: dto.notes,
          }),
          statusHistory: {
            create: {
              status: dto.status,
              notes: dto.notes,
              changedBy: adminId,
            },
          },
        },
      });

      // Release inventory on cancel/return
      if (['cancelled', 'returned'].includes(dto.status)) {
        const items = await tx.orderItem.findMany({ where: { orderId: id } });
        for (const item of items) {
          const inventory = await tx.inventory.findFirst({
            where: { variantId: item.variantId, storeId: order.storeId || undefined },
          });
          if (inventory) {
            await tx.inventory.update({
              where: { id: inventory.id },
              data: {
                reservedQty: { decrement: item.quantity },
                ...(dto.status === 'returned' && { quantity: { increment: item.quantity } }),
              },
            });
          }
        }
      }

      // Confirm reservation on delivered
      if (dto.status === 'delivered') {
        const items = await tx.orderItem.findMany({ where: { orderId: id } });
        for (const item of items) {
          const inventory = await tx.inventory.findFirst({
            where: { variantId: item.variantId },
          });
          if (inventory) {
            await tx.inventory.update({
              where: { id: inventory.id },
              data: {
                quantity: { decrement: item.quantity },
                reservedQty: { decrement: item.quantity },
              },
            });
            await tx.inventoryTransaction.create({
              data: {
                inventoryId: inventory.id,
                type: 'sale',
                quantity: -item.quantity,
                referenceId: id,
                notes: `Sold - Order ${order.orderNumber}`,
                performedBy: adminId,
              },
            });
          }
        }
      }

      return updatedOrder;
    });

    // Notify customer
    await this.notifications.sendOrderNotification(order.userId, 'order', {
      orderId: id,
      orderNumber: order.orderNumber,
      status: dto.status,
    });

    return updated;
  }

  private async validateCartItems(items: any[], storeId?: string) {
    return Promise.all(items.map(async (item) => {
      const variant = await this.prisma.productVariant.findUnique({
        where: { id: item.variantId },
        include: {
          product: { include: { media: { take: 1, orderBy: { sortOrder: 'asc' } } } },
          inventory: storeId ? { where: { storeId } } : true,
        },
      });

      if (!variant || !variant.isActive) {
        throw new NotFoundException(`Variant not found or unavailable`);
      }

      return { ...item, variant, storeId };
    }));
  }

  private calculateShipping(subtotal: number, deliveryType: string): number {
    if (deliveryType === 'store_pickup') return 0;
    if (subtotal >= 999) return 0; // Free shipping above ₹999
    return 99; // Flat ₹99 shipping
  }

  private async applyCoupon(code: string, userId: string, subtotal: number): Promise<number> {
    const coupon = await this.prisma.coupon.findUnique({ where: { code } });
    if (!coupon || !coupon.isActive) throw new BadRequestException('Invalid coupon code');

    const now = new Date();
    if (coupon.startDate && coupon.startDate > now) throw new BadRequestException('Coupon not yet active');
    if (coupon.endDate && coupon.endDate < now) throw new BadRequestException('Coupon has expired');
    if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) throw new BadRequestException('Coupon usage limit reached');
    if (subtotal < Number(coupon.minPurchase)) throw new BadRequestException(`Minimum purchase of ₹${coupon.minPurchase} required`);

    let discount = 0;
    if (coupon.type === 'percentage') {
      discount = subtotal * (Number(coupon.value) / 100);
      if (coupon.maxDiscount) discount = Math.min(discount, Number(coupon.maxDiscount));
    } else if (coupon.type === 'fixed') {
      discount = Math.min(Number(coupon.value), subtotal);
    }

    return Math.round(discount * 100) / 100;
  }
}
