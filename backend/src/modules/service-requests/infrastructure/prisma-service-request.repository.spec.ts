import { PrismaService } from '../../../shared/infrastructure/database/prisma/prisma.service.js';
import { PrismaServiceRequestRepository } from './prisma-service-request.repository.js';

describe('PrismaServiceRequestRepository', () => {
  const zoneFindUnique = vi.fn();
  const categoryFindUnique = vi.fn();
  const historicalFindMany = vi.fn();
  const serviceRequestCreate = vi.fn();
  let repository: PrismaServiceRequestRepository;

  beforeEach(() => {
    vi.clearAllMocks();
    repository = new PrismaServiceRequestRepository({
      zone: { findUnique: zoneFindUnique },
      category: { findUnique: categoryFindUnique },
      historicalPricing: { findMany: historicalFindMany },
      serviceRequest: { create: serviceRequestCreate },
    } as unknown as PrismaService);
  });

  it('looks up only the public fields of a zone', async () => {
    zoneFindUnique.mockResolvedValue({ id: 3, city: 'Soledad', sectorName: 'Soledad Metropolitana' });

    await expect(repository.findZone(3)).resolves.toEqual({
      id: 3,
      city: 'Soledad',
      sectorName: 'Soledad Metropolitana',
    });
    expect(zoneFindUnique).toHaveBeenCalledWith({
      where: { id: 3 },
      select: { id: true, city: true, sectorName: true },
    });
  });

  it('limits historical prices to the requested category and zone and caps the result at 20', async () => {
    historicalFindMany.mockResolvedValue([
      { finalPrice: { toString: () => '125000.00' }, recordedAt: new Date('2026-01-01') },
    ]);

    await expect(repository.findHistoricalPrices(8, 3, 100)).resolves.toEqual([
      { amount: 125000, recordedAt: new Date('2026-01-01') },
    ]);
    expect(historicalFindMany).toHaveBeenCalledWith({
      where: { categoryId: 8, zoneId: 3 },
      orderBy: { recordedAt: 'desc' },
      take: 20,
      select: { finalPrice: true, recordedAt: true },
    });
  });

  it('persists the safe OPEN status and AI values returned by the use case', async () => {
    const stored = { id: 'request-id', status: 'OPEN', createdAt: new Date() };
    serviceRequestCreate.mockResolvedValue(stored);

    await expect(repository.create({
      clientId: 'client-id',
      zoneId: 3,
      suggestedCategoryId: 8,
      serviceAddress: 'Calle 1 #2-3',
      description: 'Hay una fuga en la tuberia.',
      damagePhotoUrl: 'https://storage.example/photo.jpg',
      aiEstimatedMinPrice: 125000,
      aiEstimatedMaxPrice: 180000,
    })).resolves.toEqual(stored);

    expect(serviceRequestCreate).toHaveBeenCalledWith({
      data: {
        clientId: 'client-id',
        zoneId: 3,
        suggestedCategoryId: 8,
        serviceAddress: 'Calle 1 #2-3',
        description: 'Hay una fuga en la tuberia.',
        damagePhotoUrl: 'https://storage.example/photo.jpg',
        aiEstimatedMinPrice: 125000,
        aiEstimatedMaxPrice: 180000,
        status: 'OPEN',
      },
    });
  });
});