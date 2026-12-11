import { Module } from '@nestjs/common';
import { GetLiveStatusUseCase } from './application/use-cases/get-live-status.use-case.js';
import { HealthController } from './interface/http/health.controller.js';

@Module({
  controllers: [HealthController],
  providers: [GetLiveStatusUseCase],
})
export class HealthModule {}
