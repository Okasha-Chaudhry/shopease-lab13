import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LoggerMiddleware } from './common/logger.middleware';
import { ProductsModule } from './products/products.module';
import { CartModule } from './cart/cart.module';
import { ReviewsModule } from './reviews/reviews.module';
import { OrdersModule } from './orders/orders.module';

@Module({
  imports: [
    // Cloud URL or PostgreSQL service in Docker Compose.
    TypeOrmModule.forRoot({
      type: 'postgres',
      ...(process.env.DATABASE_URL
        ? { url: process.env.DATABASE_URL }
        : {
            host: process.env.DB_HOST || 'localhost',
            port: Number(process.env.DB_PORT || 5432),
            username: process.env.DB_USER || 'shopease',
            password: process.env.DB_PASSWORD || 'shopease_lab_password',
            database: process.env.DB_NAME || 'shopease',
          }),
      // Preserve Lab 12 cloud SSL behavior; Compose uses an internal, non-TLS network.
      ssl: process.env.DB_SSL === 'false'
        ? false
        : process.env.DB_SSL === 'true' || process.env.DATABASE_URL
          ? { rejectUnauthorized: false }
          : false,
      autoLoadEntities: true, // picks up every entity registered with forFeature()
      synchronize: true, // creates/updates tables from the entities (fine for a lab, not for production)
    }),
    ProductsModule,
    CartModule,
    ReviewsModule,
    OrdersModule,
  ],
})
export class AppModule implements NestModule {
  // Middleware is attached here (not with a decorator): run it for every route.
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggerMiddleware).forRoutes('*');
  }
}
