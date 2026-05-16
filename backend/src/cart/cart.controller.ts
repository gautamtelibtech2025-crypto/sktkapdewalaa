import {
  Controller, Get, Post, Patch, Delete,
  Body, Param, UseGuards, Request, Headers,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CartService } from './cart.service';
import { Public } from '../common/decorators/public.decorator';

@ApiTags('cart')
@Controller('cart')
export class CartController {
  constructor(private cartService: CartService) {}

  @Get()
  @Public()
  async getCart(
    @Request() req: any,
    @Headers('x-session-id') sessionId?: string,
  ) {
    const userId = req.user?.id;
    return this.cartService.getOrCreate(userId, sessionId);
  }

  @Post('items')
  @Public()
  async addItem(
    @Request() req: any,
    @Headers('x-session-id') sessionId: string,
    @Body() body: { variantId: string; quantity: number },
  ) {
    const cart = await this.cartService.getOrCreate(req.user?.id, sessionId);
    return this.cartService.addItem(cart.id, body.variantId, body.quantity);
  }

  @Patch('items/:itemId')
  @Public()
  async updateItem(
    @Request() req: any,
    @Headers('x-session-id') sessionId: string,
    @Param('itemId') itemId: string,
    @Body() body: { quantity: number },
  ) {
    const cart = await this.cartService.getOrCreate(req.user?.id, sessionId);
    return this.cartService.updateItem(cart.id, itemId, body.quantity);
  }

  @Delete('items/:itemId')
  @Public()
  async removeItem(
    @Request() req: any,
    @Headers('x-session-id') sessionId: string,
    @Param('itemId') itemId: string,
  ) {
    const cart = await this.cartService.getOrCreate(req.user?.id, sessionId);
    return this.cartService.removeItem(cart.id, itemId);
  }

  @Delete()
  @Public()
  async clearCart(
    @Request() req: any,
    @Headers('x-session-id') sessionId: string,
  ) {
    const cart = await this.cartService.getOrCreate(req.user?.id, sessionId);
    return this.cartService.clearCart(cart.id);
  }

  @Post('coupon')
  @Public()
  async applyCoupon(
    @Request() req: any,
    @Headers('x-session-id') sessionId: string,
    @Body() body: { code: string },
  ) {
    const cart = await this.cartService.getOrCreate(req.user?.id, sessionId);
    return this.cartService.applyCoupon(cart.id, body.code);
  }

  @Delete('coupon')
  @Public()
  async removeCoupon(
    @Request() req: any,
    @Headers('x-session-id') sessionId: string,
  ) {
    const cart = await this.cartService.getOrCreate(req.user?.id, sessionId);
    return this.cartService.removeCoupon(cart.id);
  }
}
