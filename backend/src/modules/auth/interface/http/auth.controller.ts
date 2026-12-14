import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiConflictResponse,
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiHeader,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  getSchemaPath,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import type { Response } from 'express';
import { AuthCookieService } from '../../application/auth-cookie.service.js';
import { AuthService } from '../../application/auth.service.js';
import { UserRole } from '../../domain/user-role.js';
import type { AuthenticatedRequest } from './authenticated-request.js';
import {
  AuthMessageResponseDto,
  AuthPrincipalResponseDto,
  CsrfTokenResponseDto,
  LoginRequestDto,
  RegisterRequestDto,
} from './auth.dto.js';
import { CsrfGuard } from './csrf.guard.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';
import { Roles } from './roles.decorator.js';
import { RolesGuard } from './roles.guard.js';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly authCookieService: AuthCookieService,
  ) {}

  @Get('csrf')
  @ApiOperation({ summary: 'Issue a CSRF token for browser Auth requests' })
  @ApiOkResponse({
    description: 'CSRF token returned and set in a JavaScript-readable cookie.',
    type: CsrfTokenResponseDto,
    schema: { example: { csrfToken: 'randomNonce.signature' } },
  })
  csrf(@Res({ passthrough: true }) response: Response): CsrfTokenResponseDto {
    return { csrfToken: this.authCookieService.issueCsrfToken(response) };
  }

  @Post('register')
  @UseGuards(CsrfGuard)
  @ApiHeader({ name: 'X-CSRF-Token', required: true, description: 'Token returned by GET /auth/csrf.' })
  @ApiForbiddenResponse({ description: 'Missing, mismatched, or invalid CSRF token.' })
  @ApiOperation({ summary: 'Register a client or professional and set an HttpOnly session cookie' })
  @ApiBody({ type: RegisterRequestDto })
  @ApiCreatedResponse({
    description: 'Account created and HttpOnly session cookie set.',
    type: AuthMessageResponseDto,
    schema: {
      allOf: [{ $ref: getSchemaPath(AuthMessageResponseDto) }],
      example: { message: 'Registration successful.' },
    },
    headers: { 'Set-Cookie': { description: 'HttpOnly access token cookie.' } },
  })
  @ApiBadRequestResponse({
    description: 'Invalid input. ADMIN is not accepted for public registration.',
    schema: {
      example: {
        statusCode: 400,
        message: [{ field: 'role', message: 'Role must be either CLIENT or PROFESSIONAL.' }],
        error: 'Bad Request',
      },
    },
  })
  @ApiConflictResponse({
    description: 'An account with this email already exists.',
    schema: { example: { statusCode: 409, message: 'An account with this email already exists', error: 'Conflict' } },
  })
  async register(
    @Body() body: RegisterRequestDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<AuthMessageResponseDto> {
    const session = await this.authService.register(body);
    this.authCookieService.setAccessToken(response, session.accessToken);
    return { message: 'Registration successful.' };
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @UseGuards(CsrfGuard)
  @ApiHeader({ name: 'X-CSRF-Token', required: true, description: 'Token returned by GET /auth/csrf.' })
  @ApiForbiddenResponse({ description: 'Missing, mismatched, or invalid CSRF token.' })
  @ApiOperation({ summary: 'Log in and set an HttpOnly session cookie' })
  @ApiBody({ type: LoginRequestDto })
  @ApiOkResponse({
    description: 'Credentials accepted and HttpOnly session cookie set.',
    type: AuthMessageResponseDto,
    schema: {
      allOf: [{ $ref: getSchemaPath(AuthMessageResponseDto) }],
      example: { message: 'Login successful.' },
    },
    headers: { 'Set-Cookie': { description: 'HttpOnly access token cookie.' } },
  })
  @ApiBadRequestResponse({ description: 'Invalid request body.' })
  @ApiUnauthorizedResponse({
    description: 'The email or password is incorrect.',
    schema: { example: { statusCode: 401, message: 'Email or password is incorrect', error: 'Unauthorized' } },
  })
  async login(
    @Body() body: LoginRequestDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<AuthMessageResponseDto> {
    const session = await this.authService.login(body);
    this.authCookieService.setAccessToken(response, session.accessToken);
    return { message: 'Login successful.' };
  }

  @Get('me')
  @ApiCookieAuth('arreglao_access_token')
  @ApiOperation({ summary: 'Get the authenticated user identity' })
  @ApiOkResponse({
    description: 'Authenticated user identity.',
    type: AuthPrincipalResponseDto,
    schema: {
      allOf: [{ $ref: getSchemaPath(AuthPrincipalResponseDto) }],
      example: { user_id: 'b6f9dd2e-c1a2-4b13-942f-e388a04735f7', role: 'CLIENT' },
    },
  })
  @ApiUnauthorizedResponse({
    description: 'A valid authentication cookie is required.',
    schema: { example: { statusCode: 401, message: 'Invalid or expired token', error: 'Unauthorized' } },
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.CLIENT, UserRole.PROFESSIONAL, UserRole.ADMIN)
  me(@Req() request: AuthenticatedRequest): AuthPrincipalResponseDto {
    return request.user;
  }

  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(CsrfGuard)
  @ApiHeader({ name: 'X-CSRF-Token', required: true, description: 'Token returned by GET /auth/csrf.' })
  @ApiNoContentResponse({ description: 'Authentication cookie cleared.' })
  logout(@Res({ passthrough: true }) response: Response): void {
    this.authCookieService.clearAccessToken(response);
    this.authCookieService.clearCsrfToken(response);
  }
}