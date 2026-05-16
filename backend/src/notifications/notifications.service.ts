import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    private prisma: PrismaService,
    @InjectQueue('notifications') private notificationsQueue: Queue,
  ) {}

  async sendOrderNotification(userId: string, type: string, data: any) {
    const messages: Record<string, { title: string; message: string }> = {
      pending: { title: 'Order Placed!', message: `Your order ${data.orderNumber} has been placed successfully.` },
      confirmed: { title: 'Order Confirmed', message: `Your order ${data.orderNumber} is confirmed and being prepared.` },
      dispatched: { title: 'Order Dispatched', message: `Your order ${data.orderNumber} is on its way!` },
      out_for_delivery: { title: 'Out for Delivery', message: `Your order ${data.orderNumber} will arrive today.` },
      delivered: { title: 'Order Delivered!', message: `Your order ${data.orderNumber} has been delivered. Enjoy!` },
      cancelled: { title: 'Order Cancelled', message: `Your order ${data.orderNumber} has been cancelled.` },
    };

    const notif = messages[data.status] || {
      title: 'Order Update',
      message: `Your order ${data.orderNumber} status: ${data.status}`,
    };

    await this.prisma.notification.create({
      data: {
        userId,
        type: 'order',
        title: notif.title,
        message: notif.message,
        data,
      },
    });

    try {
      await this.notificationsQueue.add('send-email', {
        userId,
        type: 'order_update',
        data: { ...data, ...notif },
      });
    } catch (error) {
      this.logger.warn('Redis disabled: missing credentials');
    }
  }

  async getByUser(userId: string, unreadOnly = false) {
    return this.prisma.notification.findMany({
      where: { userId, ...(unreadOnly && { isRead: false }) },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }

  async markRead(notificationId: string, userId: string) {
    return this.prisma.notification.updateMany({
      where: { id: notificationId, userId },
      data: { isRead: true },
    });
  }

  async markAllRead(userId: string) {
    return this.prisma.notification.updateMany({
      where: { userId },
      data: { isRead: true },
    });
  }

  async getUnreadCount(userId: string): Promise<number> {
    return this.prisma.notification.count({
      where: { userId, isRead: false },
    });
  }
}
