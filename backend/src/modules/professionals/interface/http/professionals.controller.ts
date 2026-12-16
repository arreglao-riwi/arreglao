import { Body, Controller, Put, Req } from '@nestjs/common';
import { ApiBadRequestResponse, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ZodValidationPipe } from '../../../../shared/interface/http/zod-validation.pipe.js';
import type { AuthenticatedRequest } from '../../../auth/interface/http/authenticated-request.js';
import { SaveProfileUseCase } from '../../application/use-cases/save-profile.use-case.js';
import { ProfessionalOnly } from './professional-only.decorator.js';
import { ProfessionalProfileDto, SaveProfileRequestDto } from './professionals.dto.js';
import { saveProfileSchema } from './professionals.schemas.js';

@ApiTags('Professionals')
@Controller('professionals')
export class ProfessionalsController {
  constructor(private readonly saveProfile: SaveProfileUseCase) {}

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
}
