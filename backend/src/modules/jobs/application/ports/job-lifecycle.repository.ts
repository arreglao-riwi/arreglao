import { UserRole } from '../../../auth/domain/user-role.js';
import { JobStatus } from '../../domain/job-status.js';

export const JOB_LIFECYCLE_REPOSITORY = Symbol('JOB_LIFECYCLE_REPOSITORY');

export type JobActorRole = typeof UserRole.CLIENT | typeof UserRole.PROFESSIONAL;

export type AuthorizedJobLookup =
  | { found: true; status: JobStatus }
  | { found: false; reason: 'NOT_FOUND' | 'FORBIDDEN' | 'UNSUPPORTED_STATUS' };

export type TransitionJobStatusInput = {
  jobId: string;
  actorId: string;
  actorRole: JobActorRole;
  requestedStatus: JobStatus;
};

export type CompareAndSetJobStatusInput = {
  jobId: string;
  expectedStatus: JobStatus;
  nextStatus: JobStatus;
  startedAt?: Date;
  completedAt?: Date;
};

export interface JobLifecycleRepository {
  /** The future adapter must verify that the actor is the job's client or professional. */
  findJobForParticipant(
    jobId: string,
    actorId: string,
    actorRole: JobActorRole,
  ): Promise<AuthorizedJobLookup>;

  /**
   * Implement as a conditional update on expectedStatus so concurrent requests cannot
    * skip the lifecycle order; write startedAt or completedAt with the same update.
    * The Prisma adapter uses updateMany and succeeds only when exactly one row matched.
   */
  compareAndSetJobStatus(input: CompareAndSetJobStatusInput): Promise<boolean>;
}