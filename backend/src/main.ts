import { resolve } from 'node:path';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module.js';
import { UPLOADS_ROUTE } from './shared/infrastructure/storage/local-file-storage.js';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.setGlobalPrefix('api/v1');
  app.use(cookieParser());

  const config = app.get(ConfigService);
  app.enableCors({
    origin: config.getOrThrow<string>('FRONTEND_ORIGIN'),
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'X-CSRF-Token'],
  });

  app.useStaticAssets(resolve(config.getOrThrow<string>('UPLOADS_DIR')), {
    prefix: UPLOADS_ROUTE,
    index: false,
    setHeaders: (response) => response.setHeader('X-Content-Type-Options', 'nosniff'),
  });

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Arreglao API')
    .setDescription('REST API for the Arreglao platform.')
    .setVersion('1.0')
    .addCookieAuth('arreglao_access_token', { type: 'apiKey' }, 'arreglao_access_token')
    .build();

  const swaggerDocument = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('docs', app, swaggerDocument);

  const port = Number(process.env.PORT ?? 3000);

  await app.listen(port);
  console.log(`API available at http://localhost:${port}/api/v1`);
  console.log(`Swagger available at http://localhost:${port}/docs`);
}

await bootstrap();