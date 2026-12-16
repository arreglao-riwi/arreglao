/** Years of experience. The database has a CHECK constraint with the same values. */
export const EXPERIENCE_RANGES = ['0-1', '1-3', '4-7', '8+'] as const;
export type ExperienceRange = (typeof EXPERIENCE_RANGES)[number];

export const MAX_BIO_LENGTH = 700;
export const MAX_CAPTION_LENGTH = 150;
export const MAX_PORTFOLIO_PHOTOS = 10;

export type PortfolioPhoto = {
  id: string;
  imageUrl: string;
  caption: string | null;
  createdAt: Date;
};

/**
 * Profile data that anyone can see. Email, phone, base address, strikes and
 * suspension are left out on purpose: do not add them here.
 */
export type ProfessionalProfile = {
  id: string;
  fullName: string;
  bio: string | null;
  experienceRange: string | null;
  avatarUrl: string | null;
  verificationLevel: string;
  subscriptionPlan: string;
  zone: { id: number; city: string; sectorName: string };
  categories: { id: number; name: string }[];
  portfolioPhotos: PortfolioPhoto[];
};
