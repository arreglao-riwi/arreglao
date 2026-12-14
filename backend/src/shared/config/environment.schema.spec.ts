import { environmentSchema } from './environment.schema.js';

describe('environmentSchema', () => {
  it('requires JWT_SECRET outside the test environment', () => {
    expect(() => environmentSchema.parse({ NODE_ENV: 'development', FRONTEND_ORIGIN: 'http://localhost:5173' })).toThrow(
      'JWT_SECRET is required outside the test environment',
    );
  });

  it('requires FRONTEND_ORIGIN outside the test environment', () => {
    expect(() => environmentSchema.parse({ NODE_ENV: 'development', JWT_SECRET: 's'.repeat(32) })).toThrow(
      'FRONTEND_ORIGIN is required outside the test environment',
    );
  });

  it('requires DATABASE_URL outside the test environment', () => {
    expect(() =>
      environmentSchema.parse({
        NODE_ENV: 'development',
        JWT_SECRET: 's'.repeat(32),
        FRONTEND_ORIGIN: 'http://localhost:5173',
      }),
    ).toThrow('DATABASE_URL is required outside the test environment');
  });

  it('allows JWT_SECRET to be omitted in tests', () => {
    expect(environmentSchema.parse({ NODE_ENV: 'test' }).JWT_SECRET).toBeUndefined();
  });
});