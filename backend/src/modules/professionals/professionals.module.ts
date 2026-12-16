import { Module } from '@nestjs/common';
import { PrismaModule } from '../../shared/infrastructure/database/prisma/prisma.module.js';
import { AuthModule } from '../auth/auth.module.js';
import { ProfessionalProfileRepository } from './application/ports/professional-profile.repository.js';
import { SaveProfileUseCase } from './application/use-cases/save-profile.use-case.js';
import { PrismaProfessionalProfileRepository } from './infrastructure/prisma-professional-profile.repository.js';
import { ProfessionalsController } from './interface/http/professionals.controller.js';

@Module({
  imports: [AuthModule, PrismaModule],
  controllers: [ProfessionalsController],
  providers: [
    SaveProfileUseCase,
    { provide: ProfessionalProfileRepository, useClass: PrismaProfessionalProfileRepository },
  ],
})
export class ProfessionalsModule {}
