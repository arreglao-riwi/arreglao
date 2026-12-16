import { Injectable, NotFoundException } from '@nestjs/common';
import { ProfessionalProfile } from '../../domain/professional-profile.js';
import { ProfessionalProfileRepository } from '../ports/professional-profile.repository.js';

@Injectable()
export class GetPublicProfileUseCase {
  constructor(private readonly profiles: ProfessionalProfileRepository) {}

  async execute(id: string): Promise<ProfessionalProfile> {
    const profile = await this.profiles.findPublicById(id);
    // Same answer for missing, suspended and inactive, so the reason is not disclosed.
    if (!profile) throw new NotFoundException('Professional not found');
    return profile;
  }
}
