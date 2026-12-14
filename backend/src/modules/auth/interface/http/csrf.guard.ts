import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { AuthCookieService, CSRF_TOKEN_COOKIE } from '../../application/auth-cookie.service.js';
import { AuthenticatedRequest } from './authenticated-request.js';

@Injectable()
export class CsrfGuard implements CanActivate {
  constructor(private readonly authCookieService: AuthCookieService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const csrfCookie = request.cookies?.[CSRF_TOKEN_COOKIE];
    const csrfHeader = request.headers['x-csrf-token'];

    if (!this.authCookieService.verifyCsrfToken(csrfCookie, csrfHeader)) {
      throw new ForbiddenException('A valid CSRF token is required');
    }

    return true;
  }
}