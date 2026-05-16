import { Logger, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { BullModule } from '@nestjs/bull';
import { ScheduleModule } from '@nestjs/schedule';
import { CacheModule } from '@nestjs/cache-manager';
import { redisStore } from 'cache-manager-ioredis-yet';

import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ProductsModule } from './products/products.module';
import { CategoriesModule } from './categories/categories.module';
import { StoresModule } from './stores/stores.module';
import { InventoryModule } from './inventory/inventory.module';
import { CartModule } from './cart/cart.module';
import { OrdersModule } from './orders/orders.module';
import { PaymentsModule } from './payments/payments.module';
import { MediaModule } from './media/media.module';
import { SearchModule } from './search/search.module';
import { BannersModule } from './banners/banners.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { AdminModule, CouponsModule, ReviewsModule } from './admin/admin.module';
import { NotificationsModule } from './notifications/notifications.module';
import { HealthModule } from './health/health.module';
import configuration from './config/configuration';
import { isMissingCredential } from './common/utils/optional-service.util';

const redisLogger = new Logger('Redis');

function getRedisOptions(config: ConfigService) {
  const host = config.get<string>('redis.host');
  const port = config.get<number>('redis.port') || 6379;
  const password = config.get<string>('redis.password');

  if (isMissingCredential(host)) {
    redisLogger.warn('Redis disabled: missing credentials');
    return null;
  }

  return { host, port, password };
}

@Module({
  imports: [
    // Config
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      envFilePath: ['.env.local', '.env'],
    }),

    // Rate Limiting
    ThrottlerModule.forRoot([
      { name: 'short', ttl: 1000, limit: 10 },
      { name: 'medium', ttl: 10000, limit: 100 },
      { name: 'long', ttl: 60000, limit: 500 },
    ]),

    // Redis Cache
    CacheModule.registerAsync({
      isGlobal: true,
      inject: [ConfigService],
      useFactory: async (config: ConfigService) => {
        const redisOptions = getRedisOptions(config);
        if (!redisOptions) return { ttl: 300 };

        try {
          return {
            store: await redisStore({
              ...redisOptions,
              ttl: 300,
            }),
          };
        } catch (error) {
          redisLogger.warn('Redis disabled: missing credentials');
          return { ttl: 300 };
        }
      },
    }),

    // Bull Queue
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const redisOptions = getRedisOptions(config);
        return {
          redis: redisOptions || {
            host: '127.0.0.1',
            port: 6379,
            maxRetriesPerRequest: 1,
            enableReadyCheck: false,
          },
        };
      },
    }),

    // Scheduler
    ScheduleModule.forRoot(),

    // App Modules
    PrismaModule,
    AuthModule,
    UsersModule,
    ProductsModule,
    CategoriesModule,
    StoresModule,
    InventoryModule,
    CartModule,
    OrdersModule,
    PaymentsModule,
    MediaModule,
    SearchModule,
    CouponsModule,
    ReviewsModule,
    BannersModule,
    AnalyticsModule,
    AdminModule,
    NotificationsModule,
    HealthModule,
  ],
})
export class AppModule {}
