import {
  BadRequestException,
  Body,
  Controller,
  ForbiddenException,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { z } from 'zod';
import { UserRole } from '../../../auth/domain/user-role.js';
import type { AuthenticatedRequest } from '../../../auth/interface/http/authenticated-request.js';
import { CsrfGuard } from '../../../auth/interface/http/csrf.guard.js';
import { JwtAuthGuard } from '../../../auth/interface/http/jwt-auth.guard.js';
import { Roles } from '../../../auth/interface/http/roles.decorator.js';
import { RolesGuard } from '../../../auth/interface/http/roles.guard.js';
import { JobStatus } from '../../../jobs/domain/job-status.js';
import { TransitionJobStatusUseCase } from '../../../jobs/application/use-cases/transition-job-status.use-case.js';
import { AcceptQuoteUseCase } from '../../../quotes/application/use-cases/accept-quote.use-case.js';

const transitionSchema = z.object({
  status: z.enum([JobStatus.IN_PROGRESS, JobStatus.COMPLETED]),
}).strict();

@ApiTags('Quotes and jobs')
@Controller()
export class QuotesJobsController {
  constructor(
    private readonly acceptQuote: AcceptQuoteUseCase,
    private readonly transitionJobStatus: TransitionJobStatusUseCase,
  ) {}

  @Post('quotes/:quoteId/accept')
  @ApiCookieAuth('arreglao_access_token')
  @ApiOperation({ summary: 'Accept a quote and create the assigned job' })
  @ApiCreatedResponse({ description: 'Quote accepted, other pending quotes rejected, and job created.' })
  @ApiBadRequestResponse({ description: 'The quote id is not a UUID.' })
  @ApiForbiddenResponse({ description: 'Only the owning client can accept this quote; valid CSRF is required.' })
  @ApiNotFoundResponse({ description: 'Quote not found.' })
  @ApiConflictResponse({ description: 'Request is not open, quote is not pending, or quote has expired.' })
  @ApiUnauthorizedResponse({ description: 'A valid client session is required.' })
  @UseGuards(JwtAuthGuard, RolesGuard, CsrfGuard)
  @Roles(UserRole.CLIENT)
  accept(
    @Param('quoteId', ParseUUIDPipe) quoteId: string,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.acceptQuote.execute({ quoteId, clientId: request.user.user_id });
  }

  @Post('jobs/:jobId/status')
  @HttpCode(HttpStatus.OK)
  @ApiCookieAuth('arreglao_access_token')
  @ApiOperation({ summary: 'Advance a job to its next lifecycle status' })
  @ApiOkResponse({ description: 'Job status advanced and lifecycle timestamp recorded.' })
  @ApiBadRequestResponse({ description: 'Invalid job id or status.' })
  @ApiConflictResponse({ description: 'Status transition is out of order or the job changed concurrently.' })
  @ApiForbiddenResponse({ description: 'Only a job participant can update it; valid CSRF is required.' })
  @ApiNotFoundResponse({ description: 'Job not found.' })
  @ApiUnauthorizedResponse({ description: 'A valid client or professional session is required.' })
  @UseGuards(JwtAuthGuard, RolesGuard, CsrfGuard)
  @Roles(UserRole.CLIENT, UserRole.PROFESSIONAL)
  async transition(
    @Param('jobId', ParseUUIDPipe) jobId: string,
    @Req() request: AuthenticatedRequest,
    @Body() body: unknown,
  ): Promise<void> {
    const parsed = transitionSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException(parsed.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      })));
    }

    if (request.user.role === UserRole.ADMIN) {
      throw new ForbiddenException('Only clients and professionals can update jobs');
    }

    await this.transitionJobStatus.execute({
      jobId,
      actorId: request.user.user_id,
      actorRole: request.user.role,
      requestedStatus: parsed.data.status,
    });
  }
}