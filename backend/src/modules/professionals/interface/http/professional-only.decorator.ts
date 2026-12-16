import { applyDecorators, UseGuards } from '@nestjs/common';
import {
  ApiCookieAuth,
  ApiForbiddenResponse,
  ApiHeader,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { UserRole } from '../../../auth/domain/user-role.js';
import { CsrfGuard } from '../../../auth/interface/http/csrf.guard.js';
import { JwtAuthGuard } from '../../../auth/interface/http/jwt-auth.guard.js';
import { Roles } from '../../../auth/interface/http/roles.decorator.js';
import { RolesGuard } from '../../../auth/interface/http/roles.guard.js';

/** Endpoint that changes data of the authenticated professional. */
export const ProfessionalOnly = () =>
  applyDecorators(
    UseGuards(JwtAuthGuard, RolesGuard, CsrfGuard),
    Roles(UserRole.PROFESSIONAL),
    ApiCookieAuth('arreglao_access_token'),
    ApiHeader({
      name: 'X-CSRF-Token',
      required: true,
      description: 'Token returned by GET /auth/csrf.',
    }),
    ApiUnauthorizedResponse({ description: 'A valid authentication cookie is required.' }),
    ApiForbiddenResponse({ description: 'The user is not a professional or the CSRF token is invalid.' }),
  );
