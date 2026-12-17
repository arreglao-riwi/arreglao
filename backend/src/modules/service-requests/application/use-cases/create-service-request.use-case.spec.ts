import { NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { DamageClassificationGateway } from '../ports/damage-classification.gateway.js';
import { RequestPhotoStorage } from '../ports/request-photo.storage.js';
import { ServiceRequestRepository } from '../ports/service-request.repository.js';
import { CreateServiceRequestUseCase } from './create-service-request.use-case.js';

const meta = (feature: 'damage_classification' | 'price_estimate') => ({
  feature,
  model: 'test-model',
  prompt_version: '1.0.0',
  schema_version: '1.0.0',
  latency_ms: 10,
  request_id: 'request-id',
});

const damageData = {
  category: 'plumbing',
  subcategory: 'pipe_leak',
  severity: 'medium',
  summary: 'Fuga visible en una tuberia que necesita reparacion.',
  safety_risk: false,
  requires_visit: true,
  confidence: 0.9,
  evidence: ['fuga visible'],
};

const priceData = {
  currency: 'COP',
  min: 120000,
  max: 180000,
  rationale: 'El rango considera los precios historicos y la complejidad descrita.',
  confidence: 0.8,
  factors: ['historical_prices'],
  disclaimer: 'Este valor es una estimacion y no una cotizacion final.',
};

describe('CreateServiceRequestUseCase', () => {
  const findZone = vi.fn();
  const findCategoryId = vi.fn();
  const findHistoricalPrices = vi.fn();
  const create = vi.fn();
  const classifyDamage = vi.fn();
  const estimatePrice = vi.fn();
  const savePhoto = vi.fn();
  const deletePhoto = vi.fn();
  let useCase: CreateServiceRequestUseCase;

  beforeEach(() => {
    vi.clearAllMocks();
    findZone.mockResolvedValue({ id: 2, city: 'Barranquilla', sectorName: 'Riomar / Alto Prado' });
    findCategoryId.mockResolvedValue(7);
    findHistoricalPrices.mockResolvedValue([{ amount: 150000, recordedAt: new Date() }]);
    create.mockImplementation(async (data) => ({
      ...data,
      id: 'service-request-id',
      status: 'OPEN',
      createdAt: new Date('2026-12-17T00:00:00.000Z'),
    }));
    classifyDamage.mockResolvedValue({ ok: true, data: damageData, meta: meta('damage_classification') });
    estimatePrice.mockResolvedValue({ ok: true, data: priceData, meta: meta('price_estimate') });
    savePhoto.mockResolvedValue('https://storage.example/request/photo.jpg');
    useCase = new CreateServiceRequestUseCase(
      { findZone, findCategoryId, findHistoricalPrices, create } as unknown as ServiceRequestRepository,
      { classifyDamage, estimatePrice } as unknown as DamageClassificationGateway,
      { save: savePhoto, delete: deletePhoto } as unknown as RequestPhotoStorage,
    );
  });

  it('classifies, uses up to 20 historic prices and creates an OPEN request', async () => {
    const result = await useCase.execute({
      clientId: 'client-id',
      description: 'Hay una fuga debajo del lavamanos.',
      serviceAddress: 'Calle 10 #20-30',
      zoneId: 2,
      damagePhoto: Buffer.from('validated image bytes'),
    });

    expect(classifyDamage).toHaveBeenCalledWith({
      description: 'Hay una fuga debajo del lavamanos.',
      image_observations: [],
      locale: 'es-CO',
    });
    expect(findCategoryId).toHaveBeenCalledWith('Plomería');
    expect(findHistoricalPrices).toHaveBeenCalledWith(7, 2, 20);
    expect(estimatePrice).toHaveBeenCalledWith(expect.objectContaining({
      category: 'Plomería',
      historical_prices: [{ amount: 150000, currency: 'COP', source: 'historical_pricing' }],
    }));
    expect(create).toHaveBeenCalledWith({
      clientId: 'client-id',
      zoneId: 2,
      suggestedCategoryId: 7,
      serviceAddress: 'Calle 10 #20-30',
      description: 'Hay una fuga debajo del lavamanos.',
      damagePhotoUrl: 'https://storage.example/request/photo.jpg',
      aiEstimatedMinPrice: 120000,
      aiEstimatedMaxPrice: 180000,
    });
    expect(savePhoto).toHaveBeenCalledWith('client-id', Buffer.from('validated image bytes'));
    expect(result.status).toBe('OPEN');
  });

  it('continues with safe values when classification times out', async () => {
    classifyDamage.mockRejectedValue(new Error('timeout'));

    await useCase.execute({
      clientId: 'client-id',
      description: 'Hay una fuga debajo del lavamanos.',
      serviceAddress: 'Calle 10 #20-30',
      zoneId: 2,
    });

    expect(findCategoryId).not.toHaveBeenCalled();
    expect(findHistoricalPrices).not.toHaveBeenCalled();
    expect(estimatePrice).not.toHaveBeenCalled();
    expect(create).toHaveBeenCalledWith(expect.objectContaining({
      suggestedCategoryId: null,
      aiEstimatedMinPrice: 0,
      aiEstimatedMaxPrice: 0,
    }));
  });

  it('rejects unknown categories from AI without blocking the request', async () => {
    classifyDamage.mockResolvedValue({
      ok: true,
      data: { ...damageData, category: 'appliance' },
      meta: meta('damage_classification'),
    });

    await useCase.execute({
      clientId: 'client-id',
      description: 'Hay una fuga debajo del lavamanos.',
      serviceAddress: 'Calle 10 #20-30',
      zoneId: 2,
    });

    expect(findCategoryId).not.toHaveBeenCalled();
    expect(create).toHaveBeenCalledWith(expect.objectContaining({ suggestedCategoryId: null }));
  });

  it('uses the AI error fallback when it is valid', async () => {
    classifyDamage.mockResolvedValue({
      ok: false,
      error: { code: 'MODEL_TIMEOUT', message: 'Timed out', retryable: true, fallback: damageData },
      meta: meta('damage_classification'),
    });

    await useCase.execute({
      clientId: 'client-id',
      description: 'Hay una fuga debajo del lavamanos.',
      serviceAddress: 'Calle 10 #20-30',
      zoneId: 2,
    });

    expect(findCategoryId).toHaveBeenCalledWith('Plomería');
  });

  it('keeps the request when price estimation fails and the range is invalid', async () => {
    estimatePrice.mockResolvedValue({
      ok: true,
      data: { ...priceData, min: 200000, max: 100000 },
      meta: meta('price_estimate'),
    });

    await useCase.execute({
      clientId: 'client-id',
      description: 'Hay una fuga debajo del lavamanos.',
      serviceAddress: 'Calle 10 #20-30',
      zoneId: 2,
    });

    expect(create).toHaveBeenCalledWith(expect.objectContaining({
      aiEstimatedMinPrice: 0,
      aiEstimatedMaxPrice: 0,
    }));
  });

  it('does not call AI for a nonexistent zone', async () => {
    findZone.mockResolvedValue(null);

    await expect(useCase.execute({
      clientId: 'client-id',
      description: 'Hay una fuga debajo del lavamanos.',
      serviceAddress: 'Calle 10 #20-30',
      zoneId: 999,
    })).rejects.toBeInstanceOf(NotFoundException);

    expect(classifyDamage).not.toHaveBeenCalled();
    expect(create).not.toHaveBeenCalled();
  });

  it('does not accept an uploaded photo until the shared storage adapter is wired', async () => {
    useCase = new CreateServiceRequestUseCase(
      { findZone, findCategoryId, findHistoricalPrices, create } as unknown as ServiceRequestRepository,
      { classifyDamage, estimatePrice } as unknown as DamageClassificationGateway,
    );

    await expect(useCase.execute({
      clientId: 'client-id',
      description: 'Hay una fuga debajo del lavamanos.',
      serviceAddress: 'Calle 10 #20-30',
      zoneId: 2,
      damagePhoto: Buffer.from('image bytes'),
    })).rejects.toBeInstanceOf(ServiceUnavailableException);

    expect(classifyDamage).not.toHaveBeenCalled();
    expect(create).not.toHaveBeenCalled();
  });

  it('deletes the uploaded photo if persistence fails', async () => {
    create.mockRejectedValue(new Error('database unavailable'));

    await expect(useCase.execute({
      clientId: 'client-id',
      description: 'Hay una fuga debajo del lavamanos.',
      serviceAddress: 'Calle 10 #20-30',
      zoneId: 2,
      damagePhoto: Buffer.from('validated image bytes'),
    })).rejects.toThrow('database unavailable');

    expect(savePhoto).toHaveBeenCalledOnce();
    expect(deletePhoto).toHaveBeenCalledWith('https://storage.example/request/photo.jpg');
  });
});