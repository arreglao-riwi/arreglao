import { ConflictException, ForbiddenException } from '@nestjs/common';
import { UserRole } from '../../../auth/domain/user-role.js';
import { JobStatus } from '../../domain/job-status.js';
import { JobLifecycleRepository } from '../ports/job-lifecycle.repository.js';
import { TransitionJobStatusUseCase } from './transition-job-status.use-case.js';

describe('TransitionJobStatusUseCase', () => {
  const findJobForParticipant = vi.fn();
  const compareAndSetJobStatus = vi.fn();
  const now = new Date('2026-12-17T12:00:00.000Z');
  let useCase: TransitionJobStatusUseCase;

  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
    vi.setSystemTime(now);
    useCase = new TransitionJobStatusUseCase(
      { findJobForParticipant, compareAndSetJobStatus } as unknown as JobLifecycleRepository,
    );
    findJobForParticipant.mockResolvedValue({ found: true, status: JobStatus.ASSIGNED });
    compareAndSetJobStatus.mockResolvedValue(true);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('records startedAt when moving from ASSIGNED to IN_PROGRESS', async () => {
    await useCase.execute({
      jobId: 'job-1',
      actorId: 'professional-1',
      actorRole: UserRole.PROFESSIONAL,
      requestedStatus: JobStatus.IN_PROGRESS,
    });

    expect(compareAndSetJobStatus).toHaveBeenCalledWith({
      jobId: 'job-1',
      expectedStatus: JobStatus.ASSIGNED,
      nextStatus: JobStatus.IN_PROGRESS,
      startedAt: now,
    });
  });

  it('records completedAt when moving from IN_PROGRESS to COMPLETED', async () => {
    findJobForParticipant.mockResolvedValue({ found: true, status: JobStatus.IN_PROGRESS });

    await useCase.execute({
      jobId: 'job-1',
      actorId: 'client-1',
      actorRole: UserRole.CLIENT,
      requestedStatus: JobStatus.COMPLETED,
    });

    expect(compareAndSetJobStatus).toHaveBeenCalledWith({
      jobId: 'job-1',
      expectedStatus: JobStatus.IN_PROGRESS,
      nextStatus: JobStatus.COMPLETED,
      completedAt: now,
    });
  });

  it('rejects skipped or repeated transitions without updating the job', async () => {
    await expect(
      useCase.execute({
        jobId: 'job-1',
        actorId: 'client-1',
        actorRole: UserRole.CLIENT,
        requestedStatus: JobStatus.COMPLETED,
      }),
    ).rejects.toBeInstanceOf(ConflictException);

    expect(compareAndSetJobStatus).not.toHaveBeenCalled();
  });

  it('rejects non-participants', async () => {
    findJobForParticipant.mockResolvedValue({ found: false, reason: 'FORBIDDEN' });

    await expect(
      useCase.execute({
        jobId: 'job-1',
        actorId: 'stranger-1',
        actorRole: UserRole.CLIENT,
        requestedStatus: JobStatus.IN_PROGRESS,
      }),
    ).rejects.toBeInstanceOf(ForbiddenException);

    expect(compareAndSetJobStatus).not.toHaveBeenCalled();
  });

  it('rejects stale transitions after a concurrent update', async () => {
    compareAndSetJobStatus.mockResolvedValue(false);

    await expect(
      useCase.execute({
        jobId: 'job-1',
        actorId: 'professional-1',
        actorRole: UserRole.PROFESSIONAL,
        requestedStatus: JobStatus.IN_PROGRESS,
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });
});