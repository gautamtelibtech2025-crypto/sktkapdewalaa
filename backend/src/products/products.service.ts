import {
  Injectable, NotFoundException, ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SearchService } from '../search/search.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductQueryDto } from './dto/product-query.dto';
import { Prisma } from '@prisma/client';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Inject } from '@nestjs/common';
import { Cache } from 'cache-manager';
import slugify from 'slugify';

@Injectable()
export class ProductsService {
  constructor(
    private prisma: PrismaService,
    private search: SearchService,
    @Inject(CACHE_MANAGER) private cache: Cache,
  ) {}

  private async safeCacheGet<T = any>(key: string): Promise<T | undefined> {
    try {
      return await this.cache.get<T>(key);
    } catch (err) {
      // eslint-disable-next-line no-console
      console.warn('[Cache] get error for', key, err?.message ?? err);
      return undefined;
    }
  }

  private async safeCacheSet(key: string, value: any, ttl?: number) {
    try {
      await this.cache.set(key, value, ttl);
    } catch (err) {
      // eslint-disable-next-line no-console
      console.warn('[Cache] set error for', key, err?.message ?? err);
    }
  }

  private async safeCacheDel(key: string) {
    try {
      await this.cache.del(key);
    } catch (err) {
      // eslint-disable-next-line no-console
      console.warn('[Cache] del error for', key, err?.message ?? err);
    }
  }

  async create(dto: CreateProductDto) {
    const slug = await this.generateUniqueSlug(dto.name);
    const { categoryId, variants, ...rest } = dto;

    const product = await this.prisma.product.create({
      data: {
        ...rest,
        slug,
        ...(categoryId ? { category: { connect: { id: categoryId } } } : {}),
        variants: variants ? {
          create: variants.map(v => ({
            size: v.size,
            color: v.color,
            colorHex: v.colorHex,
            price: v.price,
            comparePrice: v.comparePrice,
            costPrice: v.costPrice,
            sku: v.sku,
          })),
        } : undefined,
      },
      include: {
        variants: true,
        category: true,
        media: { orderBy: { sortOrder: 'asc' } },
      },
    });

    // Index in Meilisearch
    await this.search.indexProduct(product);
    await this.invalidateProductCache();

    return product;
  }

  async findAll(query: ProductQueryDto) {
    const {
      page = 1, limit = 20, category, search, sort = 'createdAt',
      order = 'desc', minPrice, maxPrice, sizes, colors, status = 'active',
      featured, storeId,
    } = query;

    const skip = (page - 1) * limit;

    const where: Prisma.ProductWhereInput = {
      status: status as any,
      ...(category && { category: { slug: category } }),
      ...(featured !== undefined && { isFeatured: featured }),
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
          { tags: { has: search } },
        ],
      }),
      ...(minPrice || maxPrice || sizes?.length || colors?.length ? {
        variants: {
          some: {
            isActive: true,
            ...(minPrice && { price: { gte: minPrice } }),
            ...(maxPrice && { price: { lte: maxPrice } }),
            ...(sizes?.length && { size: { in: sizes } }),
            ...(colors?.length && { color: { in: colors } }),
            ...(storeId && {
              inventory: { some: { storeId, quantity: { gt: 0 } } },
            }),
          },
        },
      } : {}),
    };

    const orderBy: Prisma.ProductOrderByWithRelationInput =
      sort === 'price'
        ? { variants: { _count: order as any } }
        : { [sort]: order };

    const [products, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        include: {
          category: { select: { id: true, name: true, slug: true } },
          media: {
            where: { type: 'image' },
            orderBy: { sortOrder: 'asc' },
            take: 2,
          },
          variants: {
            where: { isActive: true },
            include: {
              inventory: storeId ? { where: { storeId } } : true,
            },
          },
          _count: { select: { reviews: true } },
        },
      }),
      this.prisma.product.count({ where }),
    ]);

    return {
      data: products,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(slugOrId: string) {
    const cacheKey = `product:${slugOrId}`;
    const cached = await this.safeCacheGet(cacheKey);
    if (cached) return cached;

    const product = await this.prisma.product.findFirst({
      where: {
        OR: [{ slug: slugOrId }, { id: slugOrId }],
        status: 'active',
      },
      include: {
        category: true,
        media: { orderBy: { sortOrder: 'asc' } },
        variants: {
          where: { isActive: true },
          include: {
            inventory: {
              include: { store: { select: { id: true, name: true, slug: true } } },
            },
            media: { orderBy: { sortOrder: 'asc' } },
          },
        },
        reviews: {
          where: { isApproved: true },
          include: { user: { select: { name: true, avatarUrl: true } } },
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
        _count: { select: { reviews: true, wishlists: true } },
      },
    });

    if (!product) throw new NotFoundException('Product not found');

    // Add computed fields
    const enriched = {
      ...product,
      averageRating: product.reviews.length > 0
        ? product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.reviews.length
        : 0,
      totalStock: product.variants.reduce((sum, v) =>
        sum + v.inventory.reduce((s, i) => s + i.quantity, 0), 0),
      minPrice: Math.min(...product.variants.map(v => Number(v.price))),
      maxPrice: Math.max(...product.variants.map(v => Number(v.price))),
    };

    await this.safeCacheSet(cacheKey, enriched, 300);
    return enriched;
  }

  async update(id: string, dto: UpdateProductDto) {
    // Verify product exists — use prisma directly to avoid active-only filter
    const existing = await this.prisma.product.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Product not found');

    const { categoryId, variants, ...rest } = dto;

    const product = await this.prisma.$transaction(async (tx) => {
      // Update product fields
      const updated = await tx.product.update({
        where: { id },
        data: {
          ...rest,
          ...(categoryId ? { category: { connect: { id: categoryId } } } : {}),
        },
      });

      // Handle variant updates if provided
      if (variants && variants.length > 0) {
        for (const v of variants) {
          if ((v as any).id) {
            // Update existing variant
            await tx.productVariant.update({
              where: { id: (v as any).id },
              data: {
                size: v.size,
                color: v.color,
                colorHex: v.colorHex,
                price: v.price,
                comparePrice: v.comparePrice,
                costPrice: v.costPrice,
                sku: v.sku,
              },
            });
          } else {
            // Create new variant
            await tx.productVariant.create({
              data: {
                productId: id,
                size: v.size,
                color: v.color,
                colorHex: v.colorHex,
                price: v.price,
                comparePrice: v.comparePrice,
                costPrice: v.costPrice,
                sku: v.sku,
              },
            });
          }
        }
      }

      return tx.product.findUnique({
        where: { id },
        include: { variants: true, category: true, media: true },
      });
    });

    await this.search.indexProduct(product);
    await this.safeCacheDel(`product:${id}`);
    await this.safeCacheDel(`product:${product!.slug}`);

    return product;
  }

  async remove(id: string) {
    await this.prisma.product.update({
      where: { id },
      data: { status: 'archived' },
    });

    await this.search.deleteProduct(id);
    await this.safeCacheDel(`product:${id}`);
  }

  async getFeatured() {
    const cacheKey = 'products:featured';
    const cached = await this.safeCacheGet(cacheKey);
    if (cached) return cached;

    const products = await this.prisma.product.findMany({
      where: { isFeatured: true, status: 'active' },
      take: 12,
      include: {
        media: { orderBy: { sortOrder: 'asc' }, take: 1 },
        variants: {
          where: { isActive: true },
          orderBy: { price: 'asc' },
          take: 1,
        },
      },
    });

    await this.safeCacheSet(cacheKey, products, 600);
    return products;
  }

  async getRelated(productId: string, limit = 6) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
      select: { categoryId: true, tags: true },
    });

    if (!product) return [];

    return this.prisma.product.findMany({
      where: {
        id: { not: productId },
        status: 'active',
        OR: [
          { categoryId: product.categoryId },
          { tags: { hasSome: product.tags } },
        ],
      },
      take: limit,
      include: {
        media: { orderBy: { sortOrder: 'asc' }, take: 1 },
        variants: { where: { isActive: true }, take: 1 },
      },
    });
  }

  private async generateUniqueSlug(name: string): Promise<string> {
    let slug = slugify(name, { lower: true, strict: true });
    let count = 0;

    while (true) {
      const candidate = count > 0 ? `${slug}-${count}` : slug;
      const existing = await this.prisma.product.findUnique({ where: { slug: candidate } });
      if (!existing) return candidate;
      count++;
    }
  }

  private async invalidateProductCache() {
    await this.safeCacheDel('products:featured');
  }
}
