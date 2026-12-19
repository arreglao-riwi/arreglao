import { BadRequestException, Injectable } from '@nestjs/common';
import { ProfessionalProfile } from '../../domain/professional-profile.js';
import {
  ProfessionalProfileRepository,
  SaveProfileData,
} from '../ports/professional-profile.repository.js';

@Injectable()
export class SaveProfileUseCase {
  constructor(private readonly profiles: ProfessionalProfileRepository) {}

  async execute(userId: string, data: SaveProfileData): Promise<ProfessionalProfile> {
    const [zoneExists, missingCategoryIds] = await Promise.all([
      this.profiles.zoneExists(data.zoneId),
      this.profiles.findMissingCategoryIds(data.categoryIds),
    ]);

    const errors: { field: string; message: string }[] = [];
    if (!zoneExists) {
      errors.push({ field: 'zoneId', message: `Zone ${data.zoneId} does not exist.` });
    }
    if (missingCategoryIds.length > 0) {
      errors.push({
        field: 'categoryIds',
        message: `These categories do not exist: ${missingCategoryIds.join(', ')}.`,
      });
    }
    if (errors.length > 0) throw new BadRequestException(errors);

    return this.profiles.save(userId, data);
  }
}
