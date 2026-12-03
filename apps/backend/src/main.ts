import 'reflect-metadata';
import { Logger, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { API_PREFIX } from '@ecotrivia/shared-utility';
import { AppModule } from './app/app.module';
import { HttpExceptionFilter } from './app/common/filters/http-exception.filter';
import { PrismaExceptionFilter } from './app/common/filters/prisma-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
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
