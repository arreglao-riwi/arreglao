import { Injectable, NotFoundException } from '@nestjs/common';
import { FileStorage } from '../../../../shared/application/ports/file-storage.js';
import { ProfessionalProfileRepository } from '../ports/professional-profile.repository.js';

@Injectable()
export class DeletePortfolioPhotoUseCase {
  constructor(
    private readonly profiles: ProfessionalProfileRepository,
    private readonly storage: FileStorage,
  ) {}

  async execute(userId: string, photoId: string): Promise<void> {
    const imageUrl = await this.profiles.deletePortfolioPhoto(userId, photoId);
    // Same answer for a photo of another professional, so ids cannot be probed.
    if (!imageUrl) throw new NotFoundException('Portfolio photo not found');

    await this.storage.delete(imageUrl);
  }
}
