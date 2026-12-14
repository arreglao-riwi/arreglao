import { Controller, Get } from '@nestjs/common';
import {
  ApiOkResponse,
  ApiOperation,
  ApiServiceUnavailableResponse,
  ApiTags,
} from '@nestjs/swagger';
import { GetLiveStatusUseCase } from '../../application/use-cases/get-live-status.use-case.js';
import { GetReadyStatusUseCase } from '../../application/use-cases/get-ready-status.use-case.js';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(
    private readonly getLiveStatus: GetLiveStatusUseCase,
    private readonly getReadyStatus: GetReadyStatusUseCase,
  ) {}

  @Get('live')
  @ApiOperation({ summary: 'Check that the HTTP process is running' })
  @ApiOkResponse({ description: 'The API is available.' })
  live() {
    return this.getLiveStatus.execute();
  }

  @Get('ready')
  @ApiOperation({ summary: 'Check that the API can access the database' })
  @ApiOkResponse({ description: 'The API and database are available.' })
  @ApiServiceUnavailableResponse({ description: 'The database is unavailable.' })
  ready() {
    return this.getReadyStatus.execute();
  }
}
