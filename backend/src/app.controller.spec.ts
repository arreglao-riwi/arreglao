import { Test, TestingModule } from '@nestjs/testing';
import { GetLiveStatusUseCase } from './modules/health/application/use-cases/get-live-status.use-case.js';
import { GetReadyStatusUseCase } from './modules/health/application/use-cases/get-ready-status.use-case.js';
import { HealthController } from './modules/health/interface/http/health.controller.js';
import { PrismaService } from './shared/infrastructure/database/prisma/prisma.service.js';

describe('HealthController', () => {
  let healthController: HealthController;

  beforeEach(async () => {
    const prisma = {
      $queryRaw: async () => [{ '?column?': 1 }],
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        GetLiveStatusUseCase,
        GetReadyStatusUseCase,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    healthController = module.get(HealthController);
  });

  it('should report that the process is live', () => {
    expect(healthController.live()).toEqual({
      status: 'ok',
      checks: {
        process: 'ok',
      },
    });
  });

  it('should report that the API and database are ready', async () => {
    await expect(healthController.ready()).resolves.toEqual({
      status: 'ok',
      checks: {
        process: 'ok',
        database: 'ok',
      },
    });
  });
});
