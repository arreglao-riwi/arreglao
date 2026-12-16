import { Module } from '@nestjs/common';
import { PrismaModule } from '../../shared/infrastructure/database/prisma/prisma.module.js';
import { StorageModule } from '../../shared/infrastructure/storage/storage.module.js';
import { AuthModule } from '../auth/auth.module.js';
import { ProfessionalProfileRepository } from './application/ports/professional-profile.repository.js';
import { AddPortfolioPhotoUseCase } from './application/use-cases/add-portfolio-photo.use-case.js';
import { DeletePortfolioPhotoUseCase } from './application/use-cases/delete-portfolio-photo.use-case.js';
import { GetPublicProfileUseCase } from './application/use-cases/get-public-profile.use-case.js';
import { SaveProfileUseCase } from './application/use-cases/save-profile.use-case.js';
import { UpdateAvatarUseCase } from './application/use-cases/update-avatar.use-case.js';
import { PrismaProfessionalProfileRepository } from './infrastructure/prisma-professional-profile.repository.js';
import { ProfessionalsController } from './interface/http/professionals.controller.js';

@Module({
  imports: [AuthModule, PrismaModule, StorageModule],
  controllers: [ProfessionalsController],
  providers: [
    SaveProfileUseCase,
    UpdateAvatarUseCase,
    AddPortfolioPhotoUseCase,
    DeletePortfolioPhotoUseCase,
    GetPublicProfileUseCase,
    { provide: ProfessionalProfileRepository, useClass: PrismaProfessionalProfileRepository },
  ],
})
export class ProfessionalsModule {}
