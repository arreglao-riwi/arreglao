import { Injectable } from '@nestjs/common';
import { HealthStatus } from '../../domain/health-status.js';

@Injectable()
export class GetLiveStatusUseCase {
  execute(): HealthStatus {
    return {
      status: 'ok',
      checks: {
        process: 'ok',
      },
    };
  }
}
