import {
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { JobStatus, getNextJobStatus } from '../../domain/job-status.js';
import { JOB_LIFECYCLE_REPOSITORY } from '../ports/job-lifecycle.repository.js';
import type { JobActorRole, JobLifecycleRepository } from '../ports/job-lifecycle.repository.js';

@Injectable()
export class TransitionJobStatusUseCase {
  constructor(
    @Inject(JOB_LIFECYCLE_REPOSITORY)
    private readonly jobLifecycleRepository: JobLifecycleRepository,
  ) {}

  async execute(input: {
    jobId: string;
    actorId: string;
    actorRole: JobActorRole;
    requestedStatus: JobStatus;
  }): Promise<void> {
    const lookup = await this.jobLifecycleRepository.findJobForParticipant(
      input.jobId,
      input.actorId,
      input.actorRole,
    );

    if (!lookup.found) {
      if (lookup.reason === 'NOT_FOUND') throw new NotFoundException('Job not found');
      if (lookup.reason === 'UNSUPPORTED_STATUS') {
        throw new ConflictException('Job is not in a transitionable state');
      }
      throw new ForbiddenException('Only job participants can change its status');
    }

    const nextStatus = getNextJobStatus(lookup.status);
    if (nextStatus !== input.requestedStatus) {
      throw new ConflictException(`Job status must transition to ${nextStatus ?? 'no further state'}`);
    }

    const transitionedAt = new Date();
    const updated = await this.jobLifecycleRepository.compareAndSetJobStatus({
      jobId: input.jobId,
      expectedStatus: lookup.status,
      nextStatus,
      ...(nextStatus === JobStatus.IN_PROGRESS ? { startedAt: transitionedAt } : {}),
      ...(nextStatus === JobStatus.COMPLETED ? { completedAt: transitionedAt } : {}),
    });

    if (!updated) {
      throw new ConflictException('Job status changed concurrently; reload and retry');
    }
  }
}