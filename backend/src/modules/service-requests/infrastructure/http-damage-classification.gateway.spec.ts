import { ConfigService } from '@nestjs/config';
import { HttpDamageClassificationGateway } from './http-damage-classification.gateway.js';

describe('HttpDamageClassificationGateway', () => {
  const fetchMock = vi.fn();
  let originalFetch: typeof globalThis.fetch;

  beforeEach(() => {
    vi.clearAllMocks();
    originalFetch = globalThis.fetch;
    globalThis.fetch = fetchMock as typeof globalThis.fetch;
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it('posts the classification contract to the configured endpoint with a bounded timeout', async () => {
    fetchMock.mockResolvedValue({ ok: true, json: async () => ({ ok: true }) });
    const gateway = new HttpDamageClassificationGateway({
      get: (name: string, fallback?: number) => ({
        AI_DAMAGE_CLASSIFICATION_URL: 'http://ai.local/classify',
        AI_TIMEOUT_MS: 900,
      })[name] ?? fallback,
    } as unknown as ConfigService);

    await expect(gateway.classifyDamage({
      description: 'La tuberia tiene una fuga.',
      image_observations: [],
      locale: 'es-CO',
    })).resolves.toEqual({ ok: true });

    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe('http://ai.local/classify');
    expect(options.method).toBe('POST');
    expect(options.headers).toEqual({ 'content-type': 'application/json' });
    expect(options.signal).toBeInstanceOf(AbortSignal);
  });

  it('fails fast when the other developer has not configured the service endpoint', async () => {
    const gateway = new HttpDamageClassificationGateway({
      get: (_name: string, fallback?: number) => fallback,
    } as unknown as ConfigService);

    await expect(gateway.classifyDamage({
      description: 'La tuberia tiene una fuga.',
      image_observations: [],
      locale: 'es-CO',
    })).rejects.toThrow('AI_DAMAGE_CLASSIFICATION_URL is not configured');
    expect(fetchMock).not.toHaveBeenCalled();
  });
});