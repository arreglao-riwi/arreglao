import {
  Inject,
  Injectable,
  NotFoundException,
  Optional,
  ServiceUnavailableException,
} from '@nestjs/common';
import { z } from 'zod';
import { ServiceCategory, isServiceCategory, serviceCategoryNames } from '../../domain/service-category.js';
import { DAMAGE_CLASSIFICATION_GATEWAY } from '../ports/damage-classification.gateway.js';
import type {
  DamageClassificationGateway,
  DamageClassificationInput,
  PriceEstimateInput,
} from '../ports/damage-classification.gateway.js';
import { SERVICE_REQUEST_REPOSITORY } from '../ports/service-request.repository.js';
import type {
  CreatedServiceRequest,
  HistoricalPrice,
  ServiceRequestRepository,
} from '../ports/service-request.repository.js';
import { REQUEST_PHOTO_STORAGE } from '../ports/request-photo.storage.js';
import type { RequestPhotoStorage } from '../ports/request-photo.storage.js';

const metaSchema = z.object({
  feature: z.enum(['damage_classification', 'price_estimate']),
  model: z.string().min(1),
  prompt_version: z.string().min(1),
  schema_version: z.string().min(1),
  latency_ms: z.number().int().nonnegative(),
  request_id: z.string().min(1),
}).strict();

const damagePayloadSchema = z.object({
  category: z.string().min(1).max(80),
  subcategory: z.string().min(2).max(80),
  severity: z.enum(['low', 'medium', 'high']),
  summary: z.string().min(10).max(400),
  safety_risk: z.boolean(),
  requires_visit: z.boolean(),
  confidence: z.number().min(0).max(1),
  evidence: z.array(z.string()).max(5),
}).strict();

const pricePayloadSchema = z.object({
  currency: z.literal('COP'),
  min: z.number().nonnegative(),
  max: z.number().nonnegative(),
  rationale: z.string().min(20).max(600),
  confidence: z.number().min(0).max(1),
  factors: z.array(z.string()).min(1).max(6),
  disclaimer: z.string().min(10).max(200),
}).strict().refine((value) => value.max >= value.min);

const damageEnvelopeSchema = z.discriminatedUnion('ok', [
  z.object({ ok: z.literal(true), data: damagePayloadSchema, meta: metaSchema }).strict(),
  z.object({
    ok: z.literal(false),
    error: z.object({
      code: z.enum(['INVALID_INPUT', 'INVALID_MODEL_OUTPUT', 'MODEL_TIMEOUT', 'MODEL_ERROR', 'UNKNOWN']),
      message: z.string().min(1).max(200),
      retryable: z.boolean(),
      fallback: z.unknown().nullable(),
    }).strict(),
    meta: metaSchema,
  }).strict(),
]);

const priceEnvelopeSchema = z.discriminatedUnion('ok', [
  z.object({ ok: z.literal(true), data: pricePayloadSchema, meta: metaSchema }).strict(),
  z.object({
    ok: z.literal(false),
    error: z.object({
      code: z.enum(['INVALID_INPUT', 'INVALID_MODEL_OUTPUT', 'MODEL_TIMEOUT', 'MODEL_ERROR', 'UNKNOWN']),
      message: z.string().min(1).max(200),
      retryable: z.boolean(),
      fallback: z.unknown().nullable(),
    }).strict(),
    meta: metaSchema,
  }).strict(),
]);

type ClassificationResult = {
  category: ServiceCategory | null;
  confidence: number;
};

const damageFallback: ClassificationResult = { category: null, confidence: 0 };

const priceFallback = {
  min: 0,
  max: 0,
};

@Injectable()
export class CreateServiceRequestUseCase {
  constructor(
    @Inject(SERVICE_REQUEST_REPOSITORY)
    private readonly repository: ServiceRequestRepository,
    @Inject(DAMAGE_CLASSIFICATION_GATEWAY)
    private readonly aiGateway: DamageClassificationGateway,
    @Optional()
    @Inject(REQUEST_PHOTO_STORAGE)
    private readonly photoStorage?: RequestPhotoStorage,
  ) {}

  async execute(input: {
    clientId: string;
    description: string;
    serviceAddress: string;
    zoneId: number;
    damagePhoto?: Buffer;
  }): Promise<CreatedServiceRequest> {
    const zone = await this.repository.findZone(input.zoneId);
    if (!zone) throw new NotFoundException('Service zone not found');

    if (input.damagePhoto && !this.photoStorage) {
      throw new ServiceUnavailableException('Request photo storage is not configured yet');
    }

    const damagePhotoUrl = input.damagePhoto
      ? await this.photoStorage!.save(input.clientId, input.damagePhoto)
      : null;

    try {
      return await this.createWithAI(input, zone, damagePhotoUrl);
    } catch (error) {
      // Avoid orphaned uploads if the database write fails after the photo was stored.
      if (damagePhotoUrl) {
        try {
          await this.photoStorage?.delete(damagePhotoUrl);
        } catch {
          // Keep the database failure as the primary error if best-effort cleanup also fails.
        }
      }
      throw error;
    }
  }

  private async createWithAI(
    input: { clientId: string; description: string; serviceAddress: string; zoneId: number },
    zone: { id: number; city: string; sectorName: string },
    damagePhotoUrl: string | null,
  ): Promise<CreatedServiceRequest> {

    const classification = await this.classify(input.description);
    const categoryName = classification.category
      ? serviceCategoryNames[classification.category]
      : null;
    const categoryId = categoryName ? await this.repository.findCategoryId(categoryName) : null;
    const historicalPrices = categoryId
      ? await this.repository.findHistoricalPrices(categoryId, zone.id, 20)
      : [];

    const estimate = categoryName
      ? await this.estimate(input.description, categoryName, zone, historicalPrices)
      : priceFallback;

    return this.repository.create({
      clientId: input.clientId,
      zoneId: zone.id,
      suggestedCategoryId: categoryId,
      serviceAddress: input.serviceAddress,
      description: input.description,
      damagePhotoUrl,
      aiEstimatedMinPrice: estimate.min,
      aiEstimatedMaxPrice: estimate.max,
    });
  }

  private async classify(description: string): Promise<ClassificationResult> {
    const aiInput: DamageClassificationInput = {
      description,
      // The current AI contract accepts observations, not the uploaded binary; image analysis awaits that contract.
      image_observations: [],
      locale: 'es-CO',
    };

    try {
      const envelope = damageEnvelopeSchema.parse(await this.aiGateway.classifyDamage(aiInput));
      if (envelope.meta.feature !== 'damage_classification') return damageFallback;
      const payload = envelope.ok ? envelope.data : envelope.error.fallback;
      const result = damagePayloadSchema.safeParse(payload);
      if (!result.success || !isServiceCategory(result.data.category)) return damageFallback;
      return { category: result.data.category, confidence: result.data.confidence };
    } catch {
      // AI is advisory: malformed output, timeout, or transport failure must not block publishing.
      return damageFallback;
    }
  }

  private async estimate(
    description: string,
    category: string,
    zone: { city: string; sectorName: string },
    historicalPrices: HistoricalPrice[],
  ): Promise<{ min: number; max: number }> {
    const aiInput: PriceEstimateInput = {
      category,
      description,
      zone: `${zone.city} - ${zone.sectorName}`,
      urgency: 'medium',
      historical_prices: historicalPrices.slice(0, 20).map((price) => ({
        amount: price.amount,
        currency: 'COP',
        source: 'historical_pricing',
      })),
      locale: 'es-CO',
    };

    try {
      const envelope = priceEnvelopeSchema.parse(await this.aiGateway.estimatePrice(aiInput));
      if (envelope.meta.feature !== 'price_estimate') return priceFallback;
      const payload = envelope.ok ? envelope.data : envelope.error.fallback;
      const result = pricePayloadSchema.safeParse(payload);
      return result.success ? { min: result.data.min, max: result.data.max } : priceFallback;
    } catch {
      // Persist a safe unavailable range so an AI outage never prevents request creation.
      return priceFallback;
    }
  }
}