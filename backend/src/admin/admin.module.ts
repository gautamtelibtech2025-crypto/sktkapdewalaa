import { Module } from '@nestjs/common';
import { Controller, Get, Post, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Public } from '../common/decorators/public.decorator';

// ─── Reviews ─────────────────────────────────────────────────

@Injectable()
class ReviewsService {
  constructor(private prisma: PrismaService) {}

  async getProductReviews(productId: string) {
    return this.prisma.review.findMany({
      where: { productId, isApproved: true },
      include: { user: { select: { name: true, avatarUrl: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(userId: string, productId: string, data: any) {
    return this.prisma.review.create({
      data: { userId, productId, ...data },
    });
  }

  async approve(id: string) {
    return this.prisma.review.update({ where: { id }, data: { isApproved: true } });
  }
}

@Controller('reviews')
class ReviewsController {
  constructor(private service: ReviewsService) {}

  @Public() @Get(':productId')
  getForProduct(@Param('productId') productId: string) {
    return this.service.getProductReviews(productId);
  }

  @UseGuards(JwtAuthGuard) @Post(':productId')
  create(@Request() req: any, @Param('productId') productId: string, @Body() body: any) {
    return this.service.create(req.user.id, productId, body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard) @Roles('admin', 'superadmin')
  @Post(':id/approve')
  approve(@Param('id') id: string) { return this.service.approve(id); }
}

@Module({ providers: [ReviewsService], controllers: [ReviewsController] })
export class ReviewsModule {}

// ─── Coupons ─────────────────────────────────────────────────

@Injectable()
class CouponsService {
  constructor(private prisma: PrismaService) {}

  async validate(code: string, subtotal: number) {
    const coupon = await this.prisma.coupon.findUnique({ where: { code } });
    if (!coupon || !coupon.isActive) return { valid: false, message: 'Invalid coupon' };
    if (subtotal < Number(coupon.minPurchase)) return { valid: false, message: `Minimum ₹${coupon.minPurchase} required` };

    let discount = 0;
    if (coupon.type === 'percentage') {
      discount = subtotal * (Number(coupon.value) / 100);
      if (coupon.maxDiscount) discount = Math.min(discount, Number(coupon.maxDiscount));
    } else if (coupon.type === 'fixed') {
      discount = Number(coupon.value);
    }

    return { valid: true, coupon, discount: Math.round(discount) };
  }

  async findAll() { return this.prisma.coupon.findMany({ orderBy: { createdAt: 'desc' } }); }
  async create(data: any) { return this.prisma.coupon.create({ data }); }
  async update(id: string, data: any) { return this.prisma.coupon.update({ where: { id }, data }); }
}

@Controller('coupons')
class CouponsController {
  constructor(private service: CouponsService) {}

  @Public() @Post('validate')
  validate(@Body() body: { code: string; subtotal: number }) {
    return this.service.validate(body.code, body.subtotal);
  }

  @UseGuards(JwtAuthGuard, RolesGuard) @Roles('admin', 'superadmin')
  @Get() findAll() { return this.service.findAll(); }

  @UseGuards(JwtAuthGuard, RolesGuard) @Roles('admin', 'superadmin')
  @Post() create(@Body() body: any) { return this.service.create(body); }
}

@Module({ providers: [CouponsService], controllers: [CouponsController] })
export class CouponsModule {}

// ─── Admin Module ─────────────────────────────────────────────

@Controller('admin')
class AdminController {
  constructor(private prisma: PrismaService) {}

  @UseGuards(JwtAuthGuard, RolesGuard) @Roles('admin', 'superadmin')
  @Get('settings')
  getSettings() {
    return this.prisma.siteSettings.findMany();
  }

  @UseGuards(JwtAuthGuard, RolesGuard) @Roles('superadmin')
  @Post('settings')
  updateSetting(@Body() body: { key: string; value: any }) {
    return this.prisma.siteSettings.upsert({
      where: { key: body.key },
      update: { value: body.value },
      create: { key: body.key, value: body.value },
    });
  }
}

@Module({ providers: [], controllers: [AdminController] })
export class AdminModule {}

// ─── Media Module ─────────────────────────────────────────────

@Module({ providers: [], controllers: [] })
export class MediaModule {}
