import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { PrismaModule } from '../../shared/infrastructure/database/prisma/prisma.module.js';
import { DAMAGE_CLASSIFICATION_GATEWAY } from './application/ports/damage-classification.gateway.js';
import { SERVICE_REQUEST_REPOSITORY } from './application/ports/service-request.repository.js';
import { CreateServiceRequestUseCase } from './application/use-cases/create-service-request.use-case.js';
import { HttpDamageClassificationGateway } from './infrastructure/http-damage-classification.gateway.js';
import { PrismaServiceRequestRepository } from './infrastructure/prisma-service-request.repository.js';
import { ServiceRequestsController } from './interface/http/service-requests.controller.js';

@Module({
  imports: [AuthModule, PrismaModule],
  controllers: [ServiceRequestsController],
  providers: [
    CreateServiceRequestUseCase,
    { provide: SERVICE_REQUEST_REPOSITORY, useClass: PrismaServiceRequestRepository },
    { provide: DAMAGE_CLASSIFICATION_GATEWAY, useClass: HttpDamageClassificationGateway },
    // RequestPhotoStorage is intentionally not bound until PR #12's sanitizer and shared FileStorage are integrated.
  ],
})
export class ServiceRequestsModule {}