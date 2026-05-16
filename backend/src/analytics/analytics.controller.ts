import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { AnalyticsService } from './analytics.service';

@ApiTags('analytics')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'superadmin', 'store_manager')
@Controller('analytics')
export class AnalyticsController {
  constructor(private analyticsService: AnalyticsService) {}

  @Get('dashboard')
  getDashboard() { return this.analyticsService.getDashboardStats(); }

  @Get('revenue')
  getRevenue(
    @Query('period') period: 'daily' | 'weekly' | 'monthly' = 'daily',
    @Query('days') days = 30,
  ) { return this.analyticsService.getRevenueChart(period, Number(days)); }

  @Get('top-products')
  getTopProducts(@Query('limit') limit = 10) {
    return this.analyticsService.getTopProducts(Number(limit));
  }

  @Get('stores')
  getStorePerformance() { return this.analyticsService.getStorePerformance(); }

  @Get('orders/status')
  getOrderStatus() { return this.analyticsService.getOrderStatusDistribution(); }

  @Get('orders/recent')
  getRecentOrders(@Query('limit') limit = 10) {
    return this.analyticsService.getRecentOrders(Number(limit));
  }
}
