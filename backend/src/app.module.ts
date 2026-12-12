import { resolve } from 'node:path';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { HealthModule } from './modules/health/health.module.js';
import { environmentSchema } from './shared/config/environment.schema.js';
import { PrismaModule } from './shared/infrastructure/database/prisma/prisma.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [
        resolve(process.cwd(), '.env'),
        resolve(process.cwd(), 'backend/.env'),
      ],
      validate: (config) => environmentSchema.parse(config),
    }),
    PrismaModule,
    HealthModule,
  ],
})
export class AppModule {}