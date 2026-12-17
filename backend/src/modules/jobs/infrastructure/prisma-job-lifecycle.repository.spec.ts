import { PrismaService } from '../../../shared/infrastructure/database/prisma/prisma.service.js';
import { UserRole } from '../../auth/domain/user-role.js';
import { JobStatus } from '../domain/job-status.js';
import { PrismaJobLifecycleRepository } from './prisma-job-lifecycle.repository.js';

describe('PrismaJobLifecycleRepository', () => {
  const jobFindUnique = vi.fn();
  const jobUpdateMany = vi.fn();
  let repository: PrismaJobLifecycleRepository;

  beforeEach(() => {
    vi.clearAllMocks();
    repository = new PrismaJobLifecycleRepository({
      job: { findUnique: jobFindUnique, updateMany: jobUpdateMany },
    } as unknown as PrismaService);
  });

  it('authorizes the client using the request owner relation', async () => {
    jobFindUnique.mockResolvedValue({
      status: 'ASSIGNED',
      request: { clientId: 'client-1' },
      acceptedQuote: { professionalId: 'professional-1' },
    });

    await expect(repository.findJobForParticipant('job-1', 'client-1', UserRole.CLIENT))
      .resolves.toEqual({ found: true, status: JobStatus.ASSIGNED });
  });

  it('rejects users who are not participants and unsupported statuses', async () => {
    jobFindUnique.mockResolvedValue({
      status: 'ASSIGNED',
      request: { clientId: 'client-1' },
      acceptedQuote: { professionalId: 'professional-1' },
    });
    await expect(repository.findJobForParticipant('job-1', 'other', UserRole.CLIENT))
      .resolves.toEqual({ found: false, reason: 'FORBIDDEN' });

    jobFindUnique.mockResolvedValue({
      status: 'DISPUTED',
      request: { clientId: 'client-1' },
      acceptedQuote: { professionalId: 'professional-1' },
    });
    await expect(repository.findJobForParticipant('job-1', 'client-1', UserRole.CLIENT))
      .resolves.toEqual({ found: false, reason: 'UNSUPPORTED_STATUS' });
  });

  it('uses an expected-status update and writes lifecycle timestamps atomically', async () => {
    jobUpdateMany.mockResolvedValue({ count: 1 });

    await expect(repository.compareAndSetJobStatus({
      jobId: 'job-1',
      expectedStatus: JobStatus.ASSIGNED,
      nextStatus: JobStatus.IN_PROGRESS,
      startedAt: new Date('2026-12-17T10:00:00.000Z'),
    })).resolves.toBe(true);

    expect(jobUpdateMany).toHaveBeenCalledWith({
      where: { id: 'job-1', status: 'ASSIGNED' },
      data: { status: 'IN_PROGRESS', startedAt: new Date('2026-12-17T10:00:00.000Z') },
    });
  });

  it('reports a stale compare-and-set as a failed transition', async () => {
    jobUpdateMany.mockResolvedValue({ count: 0 });

    await expect(repository.compareAndSetJobStatus({
      jobId: 'job-1',
      expectedStatus: JobStatus.IN_PROGRESS,
      nextStatus: JobStatus.COMPLETED,
      completedAt: new Date(),
    })).resolves.toBe(false);
  });
});