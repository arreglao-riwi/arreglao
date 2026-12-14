import { Body, Controller, Get, HttpCode, HttpStatus, Post, Req, UseGuards } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  getSchemaPath,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { AuthService } from '../../application/auth.service.js';
import { UserRole } from '../../domain/user-role.js';
import type { AuthenticatedRequest } from './authenticated-request.js';
import {
  AuthPrincipalResponseDto,
  AuthTokenResponseDto,
  LoginRequestDto,
  RegisterRequestDto,
} from './auth.dto.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';
import { Roles } from './roles.decorator.js';
import { RolesGuard } from './roles.guard.js';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @ApiOperation({ summary: 'Register a client or professional account' })
  @ApiBody({ type: RegisterRequestDto })
  @ApiCreatedResponse({
    description: 'Account created and access token issued.',
    type: AuthTokenResponseDto,
    schema: {
      allOf: [{ $ref: getSchemaPath(AuthTokenResponseDto) }],
      example: {
        accessToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyX2lkIjoiYjZmOWRkMmUtYzFhMi00YjEzLTk0MmYtZTM4OGEwNDczNWY3Iiwicm9sZSI6IkNMSUVOVCIsImlhdCI6MTc2NTcwMDAwMCwiZXhwIjoxNzY1NzAwOTAwfQ.signature',
        tokenType: 'Bearer',
      },
    },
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
  register(@Body() body: RegisterRequestDto) {
    return this.authService.register(body);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Log in and receive an access token' })
  @ApiBody({ type: LoginRequestDto })
  @ApiOkResponse({
    description: 'Credentials accepted and access token issued.',
    type: AuthTokenResponseDto,
    schema: {
      allOf: [{ $ref: getSchemaPath(AuthTokenResponseDto) }],
      example: {
        accessToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyX2lkIjoiYjZmOWRkMmUtYzFhMi00YjEzLTk0MmYtZTM4OGEwNDczNWY3Iiwicm9sZSI6IkNMSUVOVCIsImlhdCI6MTc2NTcwMDAwMCwiZXhwIjoxNzY1NzAwOTAwfQ.signature',
        tokenType: 'Bearer',
      },
    },
  })
  @ApiBadRequestResponse({ description: 'Invalid request body.' })
  @ApiUnauthorizedResponse({
    description: 'The email or password is incorrect.',
    schema: { example: { statusCode: 401, message: 'Email or password is incorrect', error: 'Unauthorized' } },
  })
  login(@Body() body: LoginRequestDto) {
    return this.authService.login(body);
  }

  @Get('me')
  @ApiBearerAuth()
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
    description: 'A valid Bearer token is required.',
    schema: { example: { statusCode: 401, message: 'Invalid or expired token', error: 'Unauthorized' } },
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.CLIENT, UserRole.PROFESSIONAL, UserRole.ADMIN)
  me(@Req() request: AuthenticatedRequest): AuthPrincipalResponseDto {
    return request.user;
  }
}