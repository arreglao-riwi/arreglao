import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Req,
  UploadedFile,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { ZodValidationPipe } from '../../../../shared/interface/http/zod-validation.pipe.js';
import type { AuthenticatedRequest } from '../../../auth/interface/http/authenticated-request.js';
import { AddPortfolioPhotoUseCase } from '../../application/use-cases/add-portfolio-photo.use-case.js';
import { DeletePortfolioPhotoUseCase } from '../../application/use-cases/delete-portfolio-photo.use-case.js';
import { GetPublicProfileUseCase } from '../../application/use-cases/get-public-profile.use-case.js';
import { SaveProfileUseCase } from '../../application/use-cases/save-profile.use-case.js';
import { UpdateAvatarUseCase } from '../../application/use-cases/update-avatar.use-case.js';
import { ImageContentPipe, ImageUpload } from './image-upload.decorator.js';
import { ProfessionalOnly } from './professional-only.decorator.js';
import {
  AddPortfolioPhotoRequestDto,
  AvatarResponseDto,
  PortfolioPhotoDto,
  ProfessionalProfileDto,
  SaveProfileRequestDto,
  UploadAvatarRequestDto,
} from './professionals.dto.js';
import { portfolioPhotoSchema, saveProfileSchema } from './professionals.schemas.js';

@ApiTags('Professionals')
@Controller('professionals')
export class ProfessionalsController {
  constructor(
    private readonly saveProfile: SaveProfileUseCase,
    private readonly updateAvatar: UpdateAvatarUseCase,
    private readonly addPortfolioPhoto: AddPortfolioPhotoUseCase,
    private readonly deletePortfolioPhoto: DeletePortfolioPhotoUseCase,
    private readonly getPublicProfile: GetPublicProfileUseCase,
  ) {}

  @Put('me/profile')
  @ProfessionalOnly()
  @ApiOperation({ summary: 'Create or update the profile of the authenticated professional' })
  @ApiOkResponse({ type: ProfessionalProfileDto })
  @ApiBadRequestResponse({ description: 'Invalid fields, or a zone or category that does not exist.' })
  save(
    @Req() request: AuthenticatedRequest,
    @Body(new ZodValidationPipe(saveProfileSchema)) body: SaveProfileRequestDto,
  ): Promise<ProfessionalProfileDto> {
    return this.saveProfile.execute(request.user.user_id, body);
  }

  @Put('me/avatar')
  @ProfessionalOnly()
  @ImageUpload()
  @ApiOperation({ summary: 'Upload or replace the profile photo' })
  @ApiBody({ type: UploadAvatarRequestDto })
  @ApiOkResponse({ type: AvatarResponseDto })
  @ApiConflictResponse({ description: 'The professional has not created a profile yet.' })
  avatar(
    @Req() request: AuthenticatedRequest,
    @UploadedFile(ImageContentPipe) image: Buffer,
  ): Promise<AvatarResponseDto> {
    return this.updateAvatar.execute(request.user.user_id, image);
  }

  @Post('me/portfolio-photos')
  @ProfessionalOnly()
  @ImageUpload()
  @ApiOperation({ summary: 'Add a photo to the portfolio (10 at most)' })
  @ApiBody({ type: AddPortfolioPhotoRequestDto })
  @ApiCreatedResponse({ type: PortfolioPhotoDto })
  @ApiConflictResponse({ description: 'The portfolio is full or there is no profile yet.' })
  addPhoto(
    @Req() request: AuthenticatedRequest,
    @UploadedFile(ImageContentPipe) image: Buffer,
    @Body(new ZodValidationPipe(portfolioPhotoSchema)) body: { caption: string | null },
  ): Promise<PortfolioPhotoDto> {
    return this.addPortfolioPhoto.execute(request.user.user_id, image, body.caption);
  }

  @Delete('me/portfolio-photos/:photoId')
  @ProfessionalOnly()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a photo from the portfolio' })
  @ApiNoContentResponse({ description: 'Photo deleted.' })
  @ApiNotFoundResponse({ description: 'The photo does not exist or belongs to someone else.' })
  deletePhoto(
    @Req() request: AuthenticatedRequest,
    @Param('photoId', ParseUUIDPipe) photoId: string,
  ): Promise<void> {
    return this.deletePortfolioPhoto.execute(request.user.user_id, photoId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get the public profile of a professional' })
  @ApiOkResponse({ type: ProfessionalProfileDto })
  @ApiNotFoundResponse({ description: 'The professional does not exist or is not available.' })
  publicProfile(@Param('id', ParseUUIDPipe) id: string): Promise<ProfessionalProfileDto> {
    return this.getPublicProfile.execute(id);
  }
}
