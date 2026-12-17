import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/infrastructure/database/prisma/prisma.service.js';
import type {
  CreateServiceRequestData,
  CreatedServiceRequest,
  HistoricalPrice,
  ServiceRequestRepository,
  ServiceZone,
} from '../application/ports/service-request.repository.js';

@Injectable()
export class PrismaServiceRequestRepository implements ServiceRequestRepository {
  constructor(private readonly prisma: PrismaService) {}

  findZone(zoneId: number): Promise<ServiceZone | null> {
    return this.prisma.zone.findUnique({
      where: { id: zoneId },
      select: { id: true, city: true, sectorName: true },
    });
  }

  async findCategoryId(categoryName: string): Promise<number | null> {
    const category = await this.prisma.category.findUnique({
      where: { name: categoryName },
      select: { id: true },
    });
    return category?.id ?? null;
  }

  async findHistoricalPrices(
    categoryId: number,
    zoneId: number,
    limit: number,
  ): Promise<HistoricalPrice[]> {
    const rows = await this.prisma.historicalPricing.findMany({
      where: { categoryId, zoneId },
      orderBy: { recordedAt: 'desc' },
      take: Math.min(Math.max(limit, 0), 20),
      select: { finalPrice: true, recordedAt: true },
    });

    return rows.map(({ finalPrice, recordedAt }) => ({
      amount: Number(finalPrice),
      recordedAt,
    }));
  }

  create(data: CreateServiceRequestData): Promise<CreatedServiceRequest> {
    return this.prisma.serviceRequest.create({
      data: {
        clientId: data.clientId,
        zoneId: data.zoneId,
        suggestedCategoryId: data.suggestedCategoryId,
        serviceAddress: data.serviceAddress,
        description: data.description,
        damagePhotoUrl: data.damagePhotoUrl,
        aiEstimatedMinPrice: data.aiEstimatedMinPrice,
        aiEstimatedMaxPrice: data.aiEstimatedMaxPrice,
        status: 'OPEN',
      },
    }) as Promise<CreatedServiceRequest>;
  }
}