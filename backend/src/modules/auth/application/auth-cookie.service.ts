import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { CookieOptions, Response } from 'express';

export const ACCESS_TOKEN_COOKIE = 'arreglao_access_token';
export const CSRF_TOKEN_COOKIE = 'arreglao_csrf_token';
const ACCESS_TOKEN_MAX_AGE = 15 * 60 * 1000;
const CSRF_TOKEN_MAX_AGE = 2 * 60 * 60 * 1000;

@Injectable()
export class AuthCookieService {
  constructor(private readonly configService: ConfigService) {}

  setAccessToken(response: Response, token: string): void {
    response.cookie(ACCESS_TOKEN_COOKIE, token, {
      ...this.cookieOptions('/api/v1'),
      httpOnly: true,
      maxAge: ACCESS_TOKEN_MAX_AGE,
    });
  }

  clearAccessToken(response: Response): void {
    response.clearCookie(ACCESS_TOKEN_COOKIE, {
      ...this.cookieOptions('/api/v1'),
      httpOnly: true,
    });
  }

  clearCsrfToken(response: Response): void {
    response.clearCookie(CSRF_TOKEN_COOKIE, {
      ...this.cookieOptions('/api/v1/auth'),
      httpOnly: false,
    });
  }

  issueCsrfToken(response: Response): string {
    const nonce = randomBytes(32).toString('base64url');
    const token = `${nonce}.${this.signCsrfNonce(nonce)}`;
    response.cookie(CSRF_TOKEN_COOKIE, token, {
      ...this.cookieOptions('/api/v1/auth'),
      httpOnly: false,
      maxAge: CSRF_TOKEN_MAX_AGE,
    });
    return token;
  }

  verifyCsrfToken(cookieToken: unknown, headerToken: unknown): boolean {
    if (typeof cookieToken !== 'string' || typeof headerToken !== 'string') return false;
    if (!this.safeEqual(cookieToken, headerToken)) return false;

    const [nonce, signature, ...extraParts] = cookieToken.split('.');
    if (!nonce || !signature || extraParts.length > 0) return false;
    return this.safeEqual(signature, this.signCsrfNonce(nonce));
  }

  private cookieOptions(path: string): CookieOptions {
    const sameSite = this.configService.get<'strict' | 'lax' | 'none'>('AUTH_COOKIE_SAME_SITE', 'lax');
    const isProduction = this.configService.get<string>('NODE_ENV') === 'production';
    return {
      path,
      sameSite,
      secure: isProduction || sameSite === 'none',
    };
  }

  private signCsrfNonce(nonce: string): string {
    return createHmac('sha256', this.getSecret()).update(`csrf:${nonce}`).digest('base64url');
  }

  private getSecret(): string {
    const secret = this.configService.get<string>('JWT_SECRET');
    if (!secret || secret.length < 32) {
      throw new Error('JWT_SECRET must be at least 32 characters long');
    }
    return secret;
  }

  private safeEqual(left: string, right: string): boolean {
    const leftBuffer = Buffer.from(left);
    const rightBuffer = Buffer.from(right);
    return leftBuffer.length === rightBuffer.length && timingSafeEqual(leftBuffer, rightBuffer);
  }
}