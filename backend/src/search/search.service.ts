import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MeiliSearch, Index } from 'meilisearch';
import { isMissingCredential } from '../common/utils/optional-service.util';

@Injectable()
export class SearchService implements OnModuleInit {
  private client?: MeiliSearch;
  private productIndex?: Index;
  private readonly logger = new Logger(SearchService.name);

  constructor(private config: ConfigService) {
    const host = config.get<string>('meilisearch.host') || 'http://localhost:7700';
    if (isMissingCredential(host)) {
      this.logger.warn('Meilisearch disabled: missing credentials');
      return;
    }

    this.client = new MeiliSearch({
      host,
      apiKey: config.get<string>('meilisearch.masterKey'),
    });
  }

  async onModuleInit() {
    if (!this.client) return;

    try {
      this.productIndex = this.client.index('products');

      await this.productIndex.updateSettings({
        searchableAttributes: ['name', 'description', 'tags', 'category.name', 'brand', 'sku'],
        filterableAttributes: ['categoryId', 'status', 'isFeatured', 'isNew', 'tags', 'variants.size', 'variants.color'],
        sortableAttributes: ['createdAt', 'price', 'name'],
        rankingRules: ['words', 'typo', 'proximity', 'attribute', 'sort', 'exactness'],
        typoTolerance: { enabled: true, minWordSizeForTypos: { oneTypo: 4, twoTypos: 8 } },
      });

      this.logger.log('Meilisearch initialized');
    } catch (error) {
      this.logger.error('Meilisearch initialization failed', error);
    }
  }

  async indexProduct(product: any) {
    if (!this.productIndex) return;

    try {
      const doc = {
        id: product.id,
        name: product.name,
        slug: product.slug,
        description: product.description,
        shortDesc: product.shortDesc,
        sku: product.sku,
        brand: product.brand,
        tags: product.tags,
        status: product.status,
        isFeatured: product.isFeatured,
        isNew: product.isNew,
        categoryId: product.categoryId,
        category: product.category ? { name: product.category.name, slug: product.category.slug } : null,
        image: product.media?.[0]?.url || null,
        variants: product.variants?.map((v: any) => ({
          id: v.id,
          size: v.size,
          color: v.color,
          price: v.price,
          comparePrice: v.comparePrice,
        })) || [],
        price: product.variants?.[0]?.price || 0,
        createdAt: product.createdAt,
      };

      await this.productIndex.addDocuments([doc]);
    } catch (error) {
      this.logger.error(`Failed to index product ${product.id}`, error);
    }
  }

  async deleteProduct(productId: string) {
    if (!this.productIndex) return;

    try {
      await this.productIndex.deleteDocument(productId);
    } catch (error) {
      this.logger.error(`Failed to delete product ${productId} from index`, error);
    }
  }

  async search(query: string, options: {
    filters?: string;
    sort?: string[];
    page?: number;
    limit?: number;
    facets?: string[];
  } = {}) {
    if (!this.productIndex) {
      return {
        data: [],
        meta: {
          total: 0,
          page: options.page || 1,
          limit: options.limit || 20,
          totalPages: 0,
          query,
          processingTimeMs: 0,
        },
        facetDistribution: undefined,
      };
    }

    const { page = 1, limit = 20, filters, sort, facets } = options;

    const results = await this.productIndex.search(query, {
      limit,
      offset: (page - 1) * limit,
      ...(filters && { filter: filters }),
      ...(sort && { sort }),
      ...(facets && { facets }),
    });

    return {
      data: results.hits,
      meta: {
        total: results.estimatedTotalHits || 0,
        page,
        limit,
        totalPages: Math.ceil((results.estimatedTotalHits || 0) / limit),
        query: results.query,
        processingTimeMs: results.processingTimeMs,
      },
      facetDistribution: results.facetDistribution,
    };
  }

  async bulkIndexProducts(products: any[]) {
    if (!this.productIndex) return;

    const docs = products.map(p => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      description: p.description,
      tags: p.tags,
      status: p.status,
      categoryId: p.categoryId,
      image: p.media?.[0]?.url || null,
      price: p.variants?.[0]?.price || 0,
      createdAt: p.createdAt,
    }));

    await this.productIndex.addDocuments(docs, { primaryKey: 'id' });
    this.logger.log(`Indexed ${docs.length} products`);
  }
}
