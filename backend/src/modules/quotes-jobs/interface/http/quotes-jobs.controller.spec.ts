import { BadRequestException } from '@nestjs/common';
import { UserRole } from '../../../auth/domain/user-role.js';
import type { AuthenticatedRequest } from '../../../auth/interface/http/authenticated-request.js';
import { AcceptQuoteUseCase } from '../../../quotes/application/use-cases/accept-quote.use-case.js';
import { TransitionJobStatusUseCase } from '../../../jobs/application/use-cases/transition-job-status.use-case.js';
import { QuotesJobsController } from './quotes-jobs.controller.js';

describe('QuotesJobsController', () => {
  const acceptExecute = vi.fn();
  const transitionExecute = vi.fn();
  let controller: QuotesJobsController;

  beforeEach(() => {
    vi.clearAllMocks();
    controller = new QuotesJobsController(
      { execute: acceptExecute } as unknown as AcceptQuoteUseCase,
      { execute: transitionExecute } as unknown as TransitionJobStatusUseCase,
    );
  });

  it('accepts a quote on behalf of the authenticated client, not a body-supplied identity', async () => {
    acceptExecute.mockResolvedValue({ jobId: 'job-id' });
    const request = { user: { user_id: 'client-id', role: UserRole.CLIENT } } as AuthenticatedRequest;

    await expect(controller.accept('quote-id', request)).resolves.toEqual({ jobId: 'job-id' });
    expect(acceptExecute).toHaveBeenCalledWith({ quoteId: 'quote-id', clientId: 'client-id' });
  });

  it('only accepts lifecycle statuses from the strict request body', async () => {
    const request = {
      user: { user_id: 'professional-id', role: UserRole.PROFESSIONAL },
    } as AuthenticatedRequest;

    await controller.transition('job-id', request, { status: 'IN_PROGRESS' });
    expect(transitionExecute).toHaveBeenCalledWith({
      jobId: 'job-id',
      actorId: 'professional-id',
      actorRole: UserRole.PROFESSIONAL,
      requestedStatus: 'IN_PROGRESS',
    });

    await expect(controller.transition('job-id', request, { status: 'ASSIGNED' }))
      .rejects.toBeInstanceOf(BadRequestException);
    await expect(controller.transition('job-id', request, { status: 'COMPLETED', extra: true }))
      .rejects.toBeInstanceOf(BadRequestException);
  });
});