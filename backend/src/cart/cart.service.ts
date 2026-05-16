import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CartService {
  constructor(private prisma: PrismaService) {}

  async getOrCreate(userId?: string, sessionId?: string) {
    let cart = await this.prisma.cart.findFirst({
      where: userId ? { userId } : { sessionId },
      include: {
        items: {
          include: {
            variant: {
              include: {
                product: { include: { media: { take: 1, orderBy: { sortOrder: 'asc' } } } },
                inventory: true,
              },
            },
          },
        },
      },
    });

    if (!cart) {
      cart = await this.prisma.cart.create({
        data: { userId, sessionId },
        include: {
          items: {
            include: {
              variant: {
                include: {
                  product: { include: { media: { take: 1 } } },
                  inventory: true,
                },
              },
            },
          },
        },
      });
    }

    return this.enrichCart(cart);
  }

  async addItem(cartId: string, variantId: string, quantity: number) {
    const variant = await this.prisma.productVariant.findUnique({
      where: { id: variantId },
      include: { inventory: true },
    });

    if (!variant || !variant.isActive) {
      throw new NotFoundException('Product variant not found');
    }

    const totalStock = variant.inventory.reduce((sum, i) => sum + i.quantity - i.reservedQty, 0);
    if (totalStock < quantity) {
      throw new BadRequestException(`Only ${totalStock} units available`);
    }

    const existing = await this.prisma.cartItem.findFirst({
      where: { cartId, variantId },
    });

    if (existing) {
      const newQty = Math.min(existing.quantity + quantity, 10);
      return this.prisma.cartItem.update({
        where: { id: existing.id },
        data: { quantity: newQty },
      });
    }

    return this.prisma.cartItem.create({
      data: {
        cartId,
        variantId,
        quantity: Math.min(quantity, 10),
        priceSnapshot: variant.price,
      },
    });
  }

  async updateItem(cartId: string, itemId: string, quantity: number) {
    if (quantity < 1) {
      return this.removeItem(cartId, itemId);
    }
    return this.prisma.cartItem.updateMany({
      where: { id: itemId, cartId },
      data: { quantity: Math.min(quantity, 10) },
    });
  }

  async removeItem(cartId: string, itemId: string) {
    return this.prisma.cartItem.deleteMany({
      where: { id: itemId, cartId },
    });
  }

  async clearCart(cartId: string) {
    return this.prisma.cartItem.deleteMany({ where: { cartId } });
  }

  async applyCoupon(cartId: string, code: string) {
    const coupon = await this.prisma.coupon.findUnique({ where: { code } });
    if (!coupon || !coupon.isActive) throw new BadRequestException('Invalid coupon');

    await this.prisma.cart.update({ where: { id: cartId }, data: { couponCode: code } });
    return { coupon, message: 'Coupon applied' };
  }

  async removeCoupon(cartId: string) {
    return this.prisma.cart.update({ where: { id: cartId }, data: { couponCode: null } });
  }

  private enrichCart(cart: any) {
    const subtotal = cart.items.reduce(
      (sum: number, item: any) => sum + Number(item.priceSnapshot) * item.quantity, 0,
    );
    return {
      ...cart,
      subtotal,
      itemCount: cart.items.reduce((sum: number, i: any) => sum + i.quantity, 0),
    };
  }
}
