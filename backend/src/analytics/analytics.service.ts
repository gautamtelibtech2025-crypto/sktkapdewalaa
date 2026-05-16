import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Inject } from '@nestjs/common';
import { Cache } from 'cache-manager';
import dayjs = require('dayjs');
import weekOfYear = require('dayjs/plugin/weekOfYear');

dayjs.extend(weekOfYear);

@Injectable()
export class AnalyticsService {
  constructor(
    private prisma: PrismaService,
    @Inject(CACHE_MANAGER) private cache: Cache,
  ) {}

  // ─── Dashboard Overview ─────────────────────────────────
  async getDashboardStats() {
    const cacheKey = 'analytics:dashboard';
    const cached = await this.cache.get(cacheKey);
    if (cached) return cached;

    const today = dayjs().startOf('day').toDate();
    const thisMonth = dayjs().startOf('month').toDate();
    const lastMonth = dayjs().subtract(1, 'month').startOf('month').toDate();
    const lastMonthEnd = dayjs().startOf('month').toDate();

    const [
      totalRevenue, monthRevenue, lastMonthRevenue,
      totalOrders, todayOrders, pendingOrders,
      totalUsers, newUsersThisMonth,
      totalProducts, lowStockProducts,
    ] = await Promise.all([
      // Revenue
      this.prisma.order.aggregate({
        where: { paymentStatus: 'paid' },
        _sum: { totalAmount: true },
      }),
      this.prisma.order.aggregate({
        where: { paymentStatus: 'paid', createdAt: { gte: thisMonth } },
        _sum: { totalAmount: true },
      }),
      this.prisma.order.aggregate({
        where: { paymentStatus: 'paid', createdAt: { gte: lastMonth, lt: lastMonthEnd } },
        _sum: { totalAmount: true },
      }),
      // Orders
      this.prisma.order.count(),
      this.prisma.order.count({ where: { createdAt: { gte: today } } }),
      this.prisma.order.count({ where: { status: { in: ['pending', 'confirmed', 'processing'] } } }),
      // Users
      this.prisma.user.count({ where: { role: 'customer' } }),
      this.prisma.user.count({ where: { role: 'customer', createdAt: { gte: thisMonth } } }),
      // Products — low stock count uses raw query to compare quantity against per-record threshold
      this.prisma.product.count({ where: { status: 'active' } }),
      this.prisma.$queryRaw<[{count: bigint}]>`
        SELECT COUNT(*)::bigint as count FROM inventory WHERE quantity <= low_stock_threshold
      `.then(r => Number(r[0]?.count || 0)),
    ]);

    const monthRevenueVal = Number(monthRevenue._sum.totalAmount || 0);
    const lastMonthRevenueVal = Number(lastMonthRevenue._sum.totalAmount || 0);
    const revenueGrowth = lastMonthRevenueVal > 0
      ? ((monthRevenueVal - lastMonthRevenueVal) / lastMonthRevenueVal) * 100
      : 100;

    const stats = {
      revenue: {
        total: Number(totalRevenue._sum.totalAmount || 0),
        thisMonth: monthRevenueVal,
        growth: Math.round(revenueGrowth * 100) / 100,
      },
      orders: {
        total: totalOrders,
        today: todayOrders,
        pending: pendingOrders,
      },
      users: {
        total: totalUsers,
        newThisMonth: newUsersThisMonth,
      },
      products: {
        total: totalProducts,
        lowStock: lowStockProducts,
      },
    };

    await this.cache.set(cacheKey, stats, 300); // Cache 5 minutes
    return stats;
  }

  // ─── Revenue Chart ──────────────────────────────────────
  async getRevenueChart(period: 'daily' | 'weekly' | 'monthly' = 'daily', days = 30) {
    const startDate = dayjs().subtract(days, 'day').toDate();

    const orders = await this.prisma.order.findMany({
      where: {
        paymentStatus: 'paid',
        createdAt: { gte: startDate },
      },
      select: { totalAmount: true, createdAt: true },
    });

    // Group by period
    const grouped = orders.reduce((acc, order) => {
      let key: string;
      if (period === 'daily') {
        key = dayjs(order.createdAt).format('YYYY-MM-DD');
      } else if (period === 'weekly') {
        key = `Week ${dayjs(order.createdAt).week()}`;
      } else {
        key = dayjs(order.createdAt).format('YYYY-MM');
      }

      if (!acc[key]) acc[key] = { date: key, revenue: 0, orders: 0 };
      acc[key].revenue += Number(order.totalAmount);
      acc[key].orders++;
      return acc;
    }, {} as Record<string, any>);

    return Object.values(grouped).sort((a: any, b: any) =>
      a.date.localeCompare(b.date));
  }

  // ─── Top Products ───────────────────────────────────────
  async getTopProducts(limit = 10) {
    const result = await this.prisma.orderItem.groupBy({
      by: ['variantId'],
      _sum: { quantity: true, totalPrice: true },
      orderBy: { _sum: { totalPrice: 'desc' } },
      take: limit,
    });

    const variantIds = result.map(r => r.variantId);
    const variants = await this.prisma.productVariant.findMany({
      where: { id: { in: variantIds } },
      include: {
        product: {
          include: { media: { take: 1 } },
        },
      },
    });

    return result.map(r => {
      const variant = variants.find(v => v.id === r.variantId);
      return {
        product: variant?.product,
        variant,
        totalSold: r._sum.quantity,
        totalRevenue: r._sum.totalPrice,
      };
    });
  }

  // ─── Store Performance ──────────────────────────────────
  async getStorePerformance() {
    const stores = await this.prisma.store.findMany({
      where: { isActive: true },
      include: {
        orders: {
          where: { paymentStatus: 'paid' },
          select: { totalAmount: true },
        },
        inventory: {
          select: { quantity: true },
        },
      },
    });

    return stores.map(store => ({
      id: store.id,
      name: store.name,
      slug: store.slug,
      totalRevenue: store.orders.reduce((sum, o) => sum + Number(o.totalAmount), 0),
      totalOrders: store.orders.length,
      totalStock: store.inventory.reduce((sum, i) => sum + i.quantity, 0),
    }));
  }

  // ─── Order Status Distribution ──────────────────────────
  async getOrderStatusDistribution() {
    return this.prisma.order.groupBy({
      by: ['status'],
      _count: { id: true },
    });
  }

  // ─── Recent Orders ──────────────────────────────────────
  async getRecentOrders(limit = 10) {
    return this.prisma.order.findMany({
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { name: true, email: true } },
        items: { select: { quantity: true } },
      },
    });
  }
}
