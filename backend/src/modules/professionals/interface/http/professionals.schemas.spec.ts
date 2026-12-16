import { portfolioPhotoSchema, saveProfileSchema } from './professionals.schemas.js';

describe('saveProfileSchema', () => {
  const valid = { zoneId: 2, categoryIds: [1, 3], bio: 'Electrician', experienceRange: '4-7' };

  it('accepts a valid profile and removes repeated categories', () => {
    expect(saveProfileSchema.parse({ ...valid, categoryIds: [1, 3, 1] })).toEqual(valid);
  });

  it.each([
    ['no categories', { categoryIds: [] }],
    ['an unknown experience range', { experienceRange: '20' }],
    ['a blank bio', { bio: '   ' }],
    ['a bio that is too long', { bio: 'a'.repeat(701) }],
    ['a zone id out of the integer range', { zoneId: 3_000_000_000 }],
    ['the subscription plan', { subscriptionPlan: 'PRO' }],
    ['the verification level', { verificationLevel: 'VERIFIED' }],
    ['the strikes', { strikesCount: 0 }],
    ['another user id', { userId: 'b6f9dd2e-c1a2-4b13-942f-e388a04735f7' }],
  ])('rejects %s', (_label, change) => {
    expect(saveProfileSchema.safeParse({ ...valid, ...change }).success).toBe(false);
  });
});

describe('portfolioPhotoSchema', () => {
  it.each([
    [{ caption: '  New panel ' }, 'New panel'],
    [{ caption: '  ' }, null],
    [{}, null],
  ])('reads %j', (body, caption) => {
    expect(portfolioPhotoSchema.parse(body)).toEqual({ caption });
  });

  it('rejects a caption that does not fit in the database', () => {
    expect(portfolioPhotoSchema.safeParse({ caption: 'a'.repeat(151) }).success).toBe(false);
  });
});
