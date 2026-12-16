import 'reflect-metadata';
import { Logger, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { API_PREFIX } from '@ecotrivia/shared-utility';
import { AppModule } from './app/app.module';
import { HttpExceptionFilter } from './app/common/filters/http-exception.filter';
import { PrismaExceptionFilter } from './app/common/filters/prisma-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    // Keeps each request's exact bytes too: Razorpay signs the webhook body as sent.
    rawBody: true,
  });
  // One proxy (Render / a load balancer) sits in front in production: trust exactly that hop,
  // so req.ip is the shopper's address (used by per-IP try limits) and can't be faked.
  app.set('trust proxy', 1);
  const config = app.get(ConfigService);

  app.setGlobalPrefix(API_PREFIX);
  app.enableCors({ origin: config.get<string>('frontendUrl'), credentials: true });
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
  );
  // Catch-all first, specific second (Nest picks the most specific match).
  app.useGlobalFilters(new HttpExceptionFilter(), new PrismaExceptionFilter());
  app.enableShutdownHooks();

  const port = config.get<number>('port') ?? 8080;
  await app.listen(port);
  Logger.log(`🌿 EcoTrivia API running on http://localhost:${port}/${API_PREFIX}`, 'Bootstrap');
}

bootstrap();
