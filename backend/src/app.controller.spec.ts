import { Test, TestingModule } from '@nestjs/testing';
import { GetLiveStatusUseCase } from './modules/health/application/use-cases/get-live-status.use-case.js';
import { HealthController } from './modules/health/interface/http/health.controller.js';

describe('HealthController', () => {
  let healthController: HealthController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [GetLiveStatusUseCase],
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
});
