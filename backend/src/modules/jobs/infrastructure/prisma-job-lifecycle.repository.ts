import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/infrastructure/database/prisma/prisma.service.js';
import { UserRole } from '../../auth/domain/user-role.js';
import { JobStatus } from '../domain/job-status.js';
import type {
  CompareAndSetJobStatusInput,
  JobActorRole,
  JobLifecycleRepository,
} from '../application/ports/job-lifecycle.repository.js';
import type { AuthorizedJobLookup } from '../application/ports/job-lifecycle.repository.js';

@Injectable()
export class PrismaJobLifecycleRepository implements JobLifecycleRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findJobForParticipant(
    jobId: string,
    actorId: string,
    actorRole: JobActorRole,
  ): Promise<AuthorizedJobLookup> {
    const job = await this.prisma.job.findUnique({
      where: { id: jobId },
      select: {
        status: true,
        request: { select: { clientId: true } },
        acceptedQuote: { select: { professionalId: true } },
      },
    });
    if (!job) return { found: false, reason: 'NOT_FOUND' };

    const isParticipant = actorRole === UserRole.CLIENT
      ? job.request.clientId === actorId
      : job.acceptedQuote.professionalId === actorId;
    if (!isParticipant) return { found: false, reason: 'FORBIDDEN' };

    if (!Object.values(JobStatus).some((status) => status === job.status)) {
      return { found: false, reason: 'UNSUPPORTED_STATUS' };
    }

    return { found: true, status: job.status as JobStatus };
  }

  async compareAndSetJobStatus(input: CompareAndSetJobStatusInput): Promise<boolean> {
    const result = await this.prisma.job.updateMany({
      where: { id: input.jobId, status: input.expectedStatus },
      data: {
        status: input.nextStatus,
        ...(input.startedAt ? { startedAt: input.startedAt } : {}),
        ...(input.completedAt ? { completedAt: input.completedAt } : {}),
      },
    });
    return result.count === 1;
  }
}