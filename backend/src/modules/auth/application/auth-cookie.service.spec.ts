import { AuthCookieService } from './auth-cookie.service.js';

describe('AuthCookieService', () => {
  const secret = 'test-secret-with-at-least-thirty-two-characters';
  const configService = {
    get: (key: string, defaultValue?: unknown) =>
      key === 'JWT_SECRET' ? secret : defaultValue,
  };
  const service = new AuthCookieService(configService as never);

  it('accepts a signed CSRF token only when cookie and header match', () => {
    const token = service.issueCsrfToken({ cookie: vi.fn() } as never);

    expect(service.verifyCsrfToken(token, token)).toBe(true);
    expect(service.verifyCsrfToken(token, `${token}x`)).toBe(false);
  });

  it('rejects a tampered CSRF signature', () => {
    const token = service.issueCsrfToken({ cookie: vi.fn() } as never);
    const [nonce] = token.split('.');

    expect(service.verifyCsrfToken(`${nonce}.invalid-signature`, `${nonce}.invalid-signature`)).toBe(false);
  });

  it('sets the session cookie as HttpOnly and keeps the CSRF cookie readable', () => {
    const response = { cookie: vi.fn() };

    service.setAccessToken(response as never, 'signed.jwt.token');
    service.issueCsrfToken(response as never);

    expect(response.cookie).toHaveBeenNthCalledWith(
      1,
      'arreglao_access_token',
      'signed.jwt.token',
      expect.objectContaining({ httpOnly: true, sameSite: 'lax', path: '/api/v1' }),
    );
    expect(response.cookie).toHaveBeenNthCalledWith(
      2,
      'arreglao_csrf_token',
      expect.any(String),
      expect.objectContaining({ httpOnly: false, sameSite: 'lax', path: '/api/v1/auth' }),
    );
  });
});