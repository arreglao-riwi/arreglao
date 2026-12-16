import { ConflictException, Injectable } from '@nestjs/common';
import { FileStorage } from '../../../../shared/application/ports/file-storage.js';
import { createImageKey } from '../image-upload.js';
import { ProfessionalProfileRepository } from '../ports/professional-profile.repository.js';

@Injectable()
export class UpdateAvatarUseCase {
  constructor(
    private readonly profiles: ProfessionalProfileRepository,
    private readonly storage: FileStorage,
  ) {}

  async execute(userId: string, image: Buffer): Promise<{ avatarUrl: string }> {
    const key = createImageKey(`professionals/${userId}/avatar`, image);
    const avatarUrl = await this.storage.save(key, image);

    let replaced: { previousUrl: string | null } | null;
    try {
      replaced = await this.profiles.replaceAvatar(userId, avatarUrl);
    } catch (error) {
      await this.storage.delete(avatarUrl);
      throw error;
    }

    if (!replaced) {
      await this.storage.delete(avatarUrl);
      throw new ConflictException('Create your professional profile before uploading photos');
    }
    if (replaced.previousUrl) await this.storage.delete(replaced.previousUrl);

    return { avatarUrl };
  }
}
