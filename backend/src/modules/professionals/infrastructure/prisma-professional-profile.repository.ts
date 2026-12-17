import { Injectable } from '@nestjs/common';
import { Prisma } from '../../../generated/prisma/client.js';
import { PrismaService } from '../../../shared/infrastructure/database/prisma/prisma.service.js';
import {
  AddPhotoResult,
  ProfessionalProfileRepository,
  SaveProfileData,
} from '../application/ports/professional-profile.repository.js';
import { ProfessionalProfile } from '../domain/professional-profile.js';

const photoSelect = {
  id: true,
  imageUrl: true,
  caption: true,
  createdAt: true,
} satisfies Prisma.ProfessionalPortfolioPhotoSelect;

const profileSelect = {
  userId: true,
  bio: true,
  experienceRange: true,
  verificationLevel: true,
  subscriptionPlan: true,
  user: { select: { fullName: true, avatarUrl: true } },
  zone: { select: { id: true, city: true, sectorName: true } },
  categories: {
    select: { category: { select: { id: true, name: true } } },
    orderBy: { category: { name: 'asc' } },
  },
  portfolioPhotos: { select: photoSelect, orderBy: { createdAt: 'desc' } },
} satisfies Prisma.ProfessionalProfileSelect;

type ProfileRow = Prisma.ProfessionalProfileGetPayload<{ select: typeof profileSelect }>;

@Injectable()
export class PrismaProfessionalProfileRepository implements ProfessionalProfileRepository {
  constructor(private readonly prisma: PrismaService) {}

  async zoneExists(zoneId: number): Promise<boolean> {
    return (await this.prisma.zone.count({ where: { id: zoneId } })) > 0;
  }

  async findMissingCategoryIds(categoryIds: number[]): Promise<number[]> {
    const found = await this.prisma.category.findMany({
      where: { id: { in: categoryIds } },
      select: { id: true },
    });
    const foundIds = new Set(found.map(({ id }) => id));
    return categoryIds.filter((id) => !foundIds.has(id));
  }

  async save(userId: string, data: SaveProfileData): Promise<ProfessionalProfile> {
    const { categoryIds, ...fields } = data;
    const categories = categoryIds.map((categoryId) => ({ categoryId }));

    // Prisma runs nested writes in a single transaction.
    const row = await this.prisma.professionalProfile.upsert({
      where: { userId },
      create: { userId, ...fields, categories: { create: categories } },
      update: { ...fields, categories: { deleteMany: {}, create: categories } },
      select: profileSelect,
    });
    return this.toDomain(row);
  }

  async findPublicById(userId: string): Promise<ProfessionalProfile | null> {
    const row = await this.prisma.professionalProfile.findFirst({
      where: { userId, isSuspended: false, user: { isActive: true } },
      select: profileSelect,
    });
    return row && this.toDomain(row);
  }

  replaceAvatar(
    userId: string,
    avatarUrl: string,
  ): Promise<{ previousUrl: string | null } | null> {
    return this.prisma.$transaction(async (tx) => {
      if (!(await this.lockProfile(tx, userId))) return null;

      const { avatarUrl: previousUrl } = await tx.user.findUniqueOrThrow({
        where: { id: userId },
        select: { avatarUrl: true },
      });
      await tx.user.update({ where: { id: userId }, data: { avatarUrl }, select: { id: true } });
      return { previousUrl };
    });
  }

  addPortfolioPhoto(
    userId: string,
    photo: { imageUrl: string; caption: string | null },
    limit: number,
  ): Promise<AddPhotoResult> {
    return this.prisma.$transaction(async (tx): Promise<AddPhotoResult> => {
      if (!(await this.lockProfile(tx, userId))) return { status: 'PROFILE_NOT_FOUND' };

      const total = await tx.professionalPortfolioPhoto.count({
        where: { professionalId: userId },
      });
      if (total >= limit) return { status: 'LIMIT_REACHED' };

      const created = await tx.professionalPortfolioPhoto.create({
        data: { professionalId: userId, ...photo },
        select: photoSelect,
      });
      return { status: 'ADDED', photo: created };
    });
  }

  async deletePortfolioPhoto(userId: string, photoId: string): Promise<string | null> {
    const ownPhoto = { id: photoId, professionalId: userId };
    const photo = await this.prisma.professionalPortfolioPhoto.findFirst({
      where: ownPhoto,
      select: { imageUrl: true },
    });
    if (!photo) return null;

    const { count } = await this.prisma.professionalPortfolioPhoto.deleteMany({ where: ownPhoto });
    return count > 0 ? photo.imageUrl : null;
  }

  /** Locks the profile row until the transaction ends. Returns false when it does not exist. */
  private async lockProfile(tx: Prisma.TransactionClient, userId: string): Promise<boolean> {
    const rows = await tx.$queryRaw<unknown[]>`
      SELECT user_id FROM professional_profiles WHERE user_id = ${userId}::uuid FOR UPDATE
    `;
    return rows.length > 0;
  }

  private toDomain({ userId, user, categories, ...profile }: ProfileRow): ProfessionalProfile {
    return {
      ...profile,
      id: userId,
      fullName: user.fullName,
      avatarUrl: user.avatarUrl,
      categories: categories.map(({ category }) => category),
    };
  }
}
