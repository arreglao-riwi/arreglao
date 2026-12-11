import { Module } from '@nestjs/common';
import { PrismaModule } from '../../shared/infrastructure/database/prisma/prisma.module.js';
import { GetLiveStatusUseCase } from './application/use-cases/get-live-status.use-case.js';
import { GetReadyStatusUseCase } from './application/use-cases/get-ready-status.use-case.js';
import { HealthController } from './interface/http/health.controller.js';

@Module({
  imports: [PrismaModule],
  controllers: [HealthController],
  providers: [GetLiveStatusUseCase, GetReadyStatusUseCase],
})
export class HealthModule {}
