import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/infrastructure/database/prisma/prisma.service.js';
import { CatalogRepository } from '../application/ports/catalog.repository.js';
import { Category } from '../domain/category.js';
import { Zone } from '../domain/zone.js';

@Injectable()
export class PrismaCatalogRepository implements CatalogRepository {
  constructor(private readonly prisma: PrismaService) {}

  findZones(): Promise<Zone[]> {
    return this.prisma.zone.findMany({
      select: { id: true, city: true, sectorName: true },
      orderBy: [{ city: 'asc' }, { sectorName: 'asc' }],
    });
  }

  findCategories(): Promise<Category[]> {
    return this.prisma.category.findMany({
      select: { id: true, name: true, description: true },
      orderBy: { name: 'asc' },
    });
  }
}
