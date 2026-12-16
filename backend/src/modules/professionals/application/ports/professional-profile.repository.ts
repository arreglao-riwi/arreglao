import {
  ExperienceRange,
  PortfolioPhoto,
  ProfessionalProfile,
} from '../../domain/professional-profile.js';

export type SaveProfileData = {
  zoneId: number;
  categoryIds: number[];
  bio: string;
  experienceRange: ExperienceRange;
};

export type AddPhotoResult =
  | { status: 'ADDED'; photo: PortfolioPhoto }
  | { status: 'PROFILE_NOT_FOUND' }
  | { status: 'LIMIT_REACHED' };

/** Abstract class instead of interface so Nest can use it as an injection token. */
export abstract class ProfessionalProfileRepository {
  abstract zoneExists(zoneId: number): Promise<boolean>;

  /** Returns the ids that do not exist in the catalog. */
  abstract findMissingCategoryIds(categoryIds: number[]): Promise<number[]>;

  /** Creates or updates the profile and replaces its categories in a single transaction. */
  abstract save(userId: string, data: SaveProfileData): Promise<ProfessionalProfile>;

  /** Returns null when the profile does not exist, is suspended or its account is inactive. */
  abstract findPublicById(userId: string): Promise<ProfessionalProfile | null>;

  /** Returns the URL that was replaced, or null when the profile does not exist. */
  abstract replaceAvatar(
    userId: string,
    avatarUrl: string,
  ): Promise<{ previousUrl: string | null } | null>;

  /** Checks the limit and adds the photo atomically, so parallel uploads cannot exceed it. */
  abstract addPortfolioPhoto(
    userId: string,
    photo: { imageUrl: string; caption: string | null },
    limit: number,
  ): Promise<AddPhotoResult>;

  /** Returns the URL of the deleted photo, or null when the professional does not own it. */
  abstract deletePortfolioPhoto(userId: string, photoId: string): Promise<string | null>;
}
