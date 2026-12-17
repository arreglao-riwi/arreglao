import { ConflictException, Injectable } from '@nestjs/common';
import { FileStorage } from '../../../../shared/application/ports/file-storage.js';
import { ImageSanitizer } from '../../../../shared/application/ports/image-sanitizer.js';
import { MAX_PORTFOLIO_PHOTOS, PortfolioPhoto } from '../../domain/professional-profile.js';
import { prepareImage } from '../image-upload.js';
import {
  AddPhotoResult,
  ProfessionalProfileRepository,
} from '../ports/professional-profile.repository.js';

@Injectable()
export class AddPortfolioPhotoUseCase {
  constructor(
    private readonly profiles: ProfessionalProfileRepository,
    private readonly storage: FileStorage,
    private readonly sanitizer: ImageSanitizer,
  ) {}

  async execute(userId: string, image: Buffer, caption: string | null): Promise<PortfolioPhoto> {
    const folder = `professionals/${userId}/portfolio`;
    const { key, content } = await prepareImage(this.sanitizer, folder, image);
    const imageUrl = await this.storage.save(key, content);

    let result: AddPhotoResult;
    try {
      result = await this.profiles.addPortfolioPhoto(
        userId,
        { imageUrl, caption },
        MAX_PORTFOLIO_PHOTOS,
      );
    } catch (error) {
      await this.storage.delete(imageUrl);
      throw error;
    }

    if (result.status === 'ADDED') return result.photo;

    await this.storage.delete(imageUrl);
    throw new ConflictException(
      result.status === 'LIMIT_REACHED'
        ? `The portfolio can have at most ${MAX_PORTFOLIO_PHOTOS} photos`
        : 'Create your professional profile before uploading photos',
    );
  }
}
