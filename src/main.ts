import 'dotenv/config'; // loads DATABASE_URL from the .env file (must be the first import)
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/all-exceptions.filter';
import { BodyPipe } from './common/body.pipe';
import { TimingInterceptor } from './common/timing.interceptor';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.useStaticAssets(join(__dirname, '..', 'public')); // serves the frontend at /
  app.setGlobalPrefix('api');

  // CORS: lets the React app call this API from another origin (e.g. Vite on :5173,
  // or a separately hosted frontend). Set FRONTEND_URL in .env to restrict it.
  app.enableCors({ origin: process.env.FRONTEND_URL || true });

  // Global = applies to every route. (Middleware: app.module.ts. Guard: @UseGuards on product writes.)
  app.useGlobalInterceptors(new TimingInterceptor());
  app.useGlobalPipes(new BodyPipe());
  app.useGlobalFilters(new AllExceptionsFilter());

  app.enableShutdownHooks();
  await app.listen(Number(process.env.PORT || 3000), '0.0.0.0');
  console.log(`ShopEase website: http://localhost:${process.env.PORT || 3000}`);
  console.log(`ShopEase API running on http://localhost:${process.env.PORT || 3000}/api`);
}
bootstrap();
