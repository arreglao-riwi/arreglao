export const DAMAGE_CLASSIFICATION_GATEWAY = Symbol('DAMAGE_CLASSIFICATION_GATEWAY');

export type DamageClassificationInput = {
  description: string;
  image_observations: string[];
  category_hint?: string;
  locale: 'es-CO';
};

export type PriceEstimateInput = {
  category: string;
  description: string;
  zone: string;
  urgency: 'low' | 'medium' | 'high';
  historical_prices: Array<{ amount: number; currency: 'COP'; source: string }>;
  locale: 'es-CO';
};

/**
 * Transport adapter is pending the AI developer's HTTP/service contract.
 * Returning unknown forces the application layer to validate the strict envelope.
 */
export interface DamageClassificationGateway {
  classifyDamage(input: DamageClassificationInput): Promise<unknown>;
  estimatePrice(input: PriceEstimateInput): Promise<unknown>;
}