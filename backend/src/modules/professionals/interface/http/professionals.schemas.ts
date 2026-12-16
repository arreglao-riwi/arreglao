import { z } from 'zod';
import { EXPERIENCE_RANGES, MAX_BIO_LENGTH } from '../../domain/professional-profile.js';

const catalogId = z.int32().positive();

// strict() rejects fields the professional must not control, such as
// subscriptionPlan, verificationLevel or strikesCount.
export const saveProfileSchema = z
  .object({
    zoneId: catalogId,
    categoryIds: z
      .array(catalogId)
      .min(1, 'Choose at least one category.')
      .max(50)
      .transform((ids) => [...new Set(ids)]),
    bio: z.string().trim().min(1).max(MAX_BIO_LENGTH),
    experienceRange: z.enum(EXPERIENCE_RANGES),
  })
  .strict();
