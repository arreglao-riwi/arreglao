import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { PrismaService } from '../../../../shared/infrastructure/database/prisma/prisma.service.js';
import { ReadyStatus } from '../../domain/ready-status.js';

@Injectable()
export class GetReadyStatusUseCase {
  constructor(private readonly prisma: PrismaService) {}

  async execute(): Promise<ReadyStatus> {
    try {
      await this.prisma.$queryRaw`SELECT 1`;

      return {
        status: 'ok',
        checks: {
          process: 'ok',
          database: 'ok',
        },
      };
    } catch {
      throw new ServiceUnavailableException({
        status: 'degraded',
        checks: {
          process: 'ok',
          database: 'unavailable',
        },
      });
    }
  }
}
