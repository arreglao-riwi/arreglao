import {
  BadRequestException,
  Body,
  Controller,
  Post,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiConsumes,
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { z } from 'zod';
import { UserRole } from '../../../auth/domain/user-role.js';
import type { AuthenticatedRequest } from '../../../auth/interface/http/authenticated-request.js';
import { CsrfGuard } from '../../../auth/interface/http/csrf.guard.js';
import { JwtAuthGuard } from '../../../auth/interface/http/jwt-auth.guard.js';
import { Roles } from '../../../auth/interface/http/roles.decorator.js';
import { RolesGuard } from '../../../auth/interface/http/roles.guard.js';
import { CreateServiceRequestUseCase } from '../../application/use-cases/create-service-request.use-case.js';

const requestBodySchema = z.object({
  description: z.string().trim().min(5).max(2000),
  serviceAddress: z.string().trim().min(1).max(200),
  zoneId: z.coerce.number().int().positive(),
}).strict();

const MAX_DAMAGE_PHOTO_BYTES = 5 * 1024 * 1024;

type UploadedImage = {
  buffer: Buffer;
  mimetype: string;
  size: number;
};

@ApiTags('Service requests')
@Controller('service-requests')
export class ServiceRequestsController {
  constructor(private readonly createServiceRequest: CreateServiceRequestUseCase) {}

  @Post()
  @ApiCookieAuth('arreglao_access_token')
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['description', 'serviceAddress', 'zoneId'],
      properties: {
        description: { type: 'string', minLength: 5, maxLength: 2000 },
        serviceAddress: { type: 'string', minLength: 1, maxLength: 200 },
        zoneId: { type: 'integer', minimum: 1 },
        damagePhoto: { type: 'string', format: 'binary' },
      },
    },
  })
  @ApiOperation({ summary: 'Create a repair request with an AI category and price suggestion' })
  @ApiCreatedResponse({ description: 'The service request was created with status OPEN.' })
  @ApiBadRequestResponse({ description: 'Invalid request fields or unsupported damage photo.' })
  @ApiUnauthorizedResponse({ description: 'A valid client session is required.' })
  @ApiForbiddenResponse({ description: 'Only clients with a valid CSRF token can publish requests.' })
  @UseGuards(JwtAuthGuard, RolesGuard, CsrfGuard)
  @Roles(UserRole.CLIENT)
  @UseInterceptors(FileInterceptor('damagePhoto', { limits: { fileSize: MAX_DAMAGE_PHOTO_BYTES } }))
  create(
    @Req() request: AuthenticatedRequest,
    @Body() body: unknown,
    @UploadedFile() photo?: UploadedImage,
  ) {
    const parsedBody = requestBodySchema.safeParse(body);
    if (!parsedBody.success) {
      throw new BadRequestException(parsedBody.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      })));
    }

    if (photo && !this.hasSupportedImageSignature(photo)) {
      throw new BadRequestException('Damage photo must be a valid JPEG, PNG, or WEBP image');
    }

    return this.createServiceRequest.execute({
      clientId: request.user.user_id,
      ...parsedBody.data,
      ...(photo ? { damagePhoto: photo.buffer } : {}),
    });
  }

  private hasSupportedImageSignature(photo: UploadedImage): boolean {
    const bytes = photo.buffer;
    if (!Buffer.isBuffer(bytes) || bytes.length === 0 || bytes.length > MAX_DAMAGE_PHOTO_BYTES) {
      return false;
    }

    const jpeg = photo.mimetype === 'image/jpeg'
      && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    const png = photo.mimetype === 'image/png'
      && bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    const webp = photo.mimetype === 'image/webp'
      && bytes.toString('ascii', 0, 4) === 'RIFF'
      && bytes.toString('ascii', 8, 12) === 'WEBP';

    return jpeg || png || webp;
  }
}