import 'reflect-metadata';
import 'dotenv/config';
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import cookieParser from 'cookie-parser';
import type { NextFunction, Request, Response } from 'express';
import { AppModule } from './app.module';
import { serveWeb } from './web/web';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.setGlobalPrefix('api', { exclude: ['rss.xml', 'sitemap.xml', 'robots.txt'] });
  app.disable('x-powered-by');
  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });
  // Sin CORS: la web y la API se sirven desde el mismo origen (en desarrollo, a través del
  // proxy de Angular).
  app.use(cookieParser());
  // Las imágenes llegan tal cual (sin multipart).
  app.useBodyParser('raw', { type: ['image/jpeg', 'image/png', 'image/webp'], limit: '10mb' });
  await serveWeb(app);

  const port = Number(process.env.PORT ?? 3000);
  await app.listen(port, '0.0.0.0');
  Logger.log(`kaitzlab escuchando en http://localhost:${port}`, 'Bootstrap');
}

bootstrap();
