import { Module } from '@nestjs/common';

// ─── Inventory Module ─────────────────────────────────────────
import { Controller, Get, Post, Patch, Body, Param, Query, UseGuards } from '@nestjs/common';
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Public } from '../common/decorators/public.decorator';

@Injectable()
class InventoryService {
  constructor(private prisma: PrismaService) {}

  async list(params?: any) {
    const { storeId, lowStock, search, page = 1, limit = 50 } = params || {};
    const skip = (page - 1) * limit;

    const where: any = {};
    if (storeId) where.storeId = storeId;
    if (lowStock) where.quantity = { lte: 5 };  // Will be further filtered by each item's threshold
    if (search) {
      where.OR = [
        { variant: { product: { name: { contains: search, mode: 'insensitive' } } } },
        { variant: { sku: { contains: search, mode: 'insensitive' } } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.inventory.findMany({
        where,
        skip,
        take: limit,
        include: {
          variant: {
            include: {
              product: { select: { id: true, name: true, slug: true, sku: true } },
            },
          },
          store: { select: { id: true, name: true, slug: true } },
        },
        orderBy: { updatedAt: 'desc' },
      }),
      this.prisma.inventory.count({ where }),
    ]);

    return {
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async getLowStock(threshold = 5) {
    return this.prisma.inventory.findMany({
      where: { quantity: { lte: threshold } },
      include: {
        variant: { include: { product: { select: { name: true, slug: true } } } },
        store: { select: { name: true, slug: true } },
      },
    });
  }

  async update(id: string, quantity: number, notes?: string) {
    const current = await this.prisma.inventory.findUnique({ where: { id } });
    if (!current) throw new Error('Inventory record not found');

    const delta = quantity - current.quantity;
    const inv = await this.prisma.inventory.update({
      where: { id },
      data: { quantity },
    });
    await this.prisma.inventoryTransaction.create({
      data: { inventoryId: id, type: 'adjustment', quantity: delta, notes: notes || `Adjusted from ${current.quantity} to ${quantity}` },
    });
    return inv;
  }

  async bulkRestock(items: Array<{ inventoryId: string; quantity: number; notes?: string }>) {
    return Promise.all(items.map(async (item) => {
      const current = await this.prisma.inventory.findUnique({ where: { id: item.inventoryId } });
      if (!current) throw new Error(`Inventory ${item.inventoryId} not found`);

      const newQty = current.quantity + item.quantity;
      const inv = await this.prisma.inventory.update({
        where: { id: item.inventoryId },
        data: { quantity: newQty },
      });
      await this.prisma.inventoryTransaction.create({
        data: {
          inventoryId: item.inventoryId,
          type: 'restock',
          quantity: item.quantity,
          notes: item.notes || `Restocked +${item.quantity}`,
        },
      });
      return inv;
    }));
  }
}

@Controller('inventory')
class InventoryController {
  constructor(private service: InventoryService) {}

  @UseGuards(JwtAuthGuard, RolesGuard) @Roles('admin', 'superadmin', 'store_manager')
  @Get()
  list(@Query() query: any) { return this.service.list(query); }

  @UseGuards(JwtAuthGuard, RolesGuard) @Roles('admin', 'superadmin', 'store_manager')
  @Get('low-stock')
  getLowStock(@Query('threshold') t = 5) { return this.service.getLowStock(Number(t)); }

  @UseGuards(JwtAuthGuard, RolesGuard) @Roles('admin', 'superadmin', 'store_manager')
  @Patch(':id')
  update(@Param('id') id: string, @Body() body: { quantity: number; notes?: string }) {
    return this.service.update(id, body.quantity, body.notes);
  }

  @UseGuards(JwtAuthGuard, RolesGuard) @Roles('admin', 'superadmin', 'store_manager')
  @Post('bulk-restock')
  bulkRestock(@Body() body: any[]) { return this.service.bulkRestock(body); }
}

@Module({ providers: [InventoryService], controllers: [InventoryController], exports: [InventoryService] })
export class InventoryModule {}
