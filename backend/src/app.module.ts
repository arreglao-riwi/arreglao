import { resolve } from 'node:path';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './modules/auth/auth.module.js';
import { HealthModule } from './modules/health/health.module.js';
import { QuotesJobsModule } from './modules/quotes-jobs/quotes-jobs.module.js';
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
    AuthModule,
    HealthModule,
    QuotesJobsModule,
  ],
})
export class AppModule {}