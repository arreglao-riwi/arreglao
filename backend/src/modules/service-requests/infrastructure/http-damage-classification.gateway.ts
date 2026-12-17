import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type {
  DamageClassificationGateway,
  DamageClassificationInput,
  PriceEstimateInput,
} from '../application/ports/damage-classification.gateway.js';

@Injectable()
export class HttpDamageClassificationGateway implements DamageClassificationGateway {
  constructor(private readonly config: ConfigService) {}

  classifyDamage(input: DamageClassificationInput): Promise<unknown> {
    return this.post('AI_DAMAGE_CLASSIFICATION_URL', input);
  }

  estimatePrice(input: PriceEstimateInput): Promise<unknown> {
    return this.post('AI_PRICE_ESTIMATE_URL', input);
  }

  private async post(
    setting: 'AI_DAMAGE_CLASSIFICATION_URL' | 'AI_PRICE_ESTIMATE_URL',
    input: DamageClassificationInput | PriceEstimateInput,
  ): Promise<unknown> {
    const url = this.config.get<string>(setting);
    if (!url) throw new Error(`${setting} is not configured`);

    // Keep requests bounded so an unavailable model cannot hold up request creation indefinitely.
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(input),
      signal: AbortSignal.timeout(this.config.get<number>('AI_TIMEOUT_MS', 2500)),
    });
    if (!response.ok) throw new Error(`AI service returned HTTP ${response.status}`);
    return response.json() as Promise<unknown>;
  }
}