import { environmentSchema } from './environment.schema.js';

describe('environmentSchema', () => {
  it('requires JWT_SECRET outside the test environment', () => {
    expect(() => environmentSchema.parse({ NODE_ENV: 'development' })).toThrow(
      'JWT_SECRET is required outside the test environment',
    );
  });

  it('allows JWT_SECRET to be omitted in tests', () => {
    expect(environmentSchema.parse({ NODE_ENV: 'test' }).JWT_SECRET).toBeUndefined();
  });
});