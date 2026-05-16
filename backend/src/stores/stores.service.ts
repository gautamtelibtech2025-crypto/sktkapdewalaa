import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Inject } from '@nestjs/common';
import { Cache } from 'cache-manager';

@Injectable()
export class StoresService {
  constructor(
    private prisma: PrismaService,
    @Inject(CACHE_MANAGER) private cache: Cache,
  ) {}

  async findAll() {
    const cacheKey = 'stores:all';
    const cached = await this.cache.get(cacheKey);
    if (cached) return cached;

    const stores = await this.prisma.store.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
    });

    await this.cache.set(cacheKey, stores, 3600);
    return stores;
  }

  async findOne(slugOrId: string) {
    const store = await this.prisma.store.findFirst({
      where: {
        isActive: true,
        OR: [{ slug: slugOrId }, { id: slugOrId }],
      },
    });
    if (!store) throw new NotFoundException('Store not found');
    return store;
  }

  async getInventory(storeSlug: string, productId: string) {
    const store = await this.findOne(storeSlug);
    return this.prisma.inventory.findMany({
      where: {
        storeId: store.id,
        variant: { productId, isActive: true },
      },
      include: {
        variant: { select: { id: true, size: true, color: true, price: true } },
      },
    });
  }
}
