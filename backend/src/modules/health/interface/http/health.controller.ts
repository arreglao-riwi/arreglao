import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { GetLiveStatusUseCase } from '../../application/use-cases/get-live-status.use-case.js';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(private readonly getLiveStatus: GetLiveStatusUseCase) {}

  @Get('live')
  @ApiOperation({ summary: 'Comprueba que el proceso HTTP está activo' })
  @ApiOkResponse({ description: 'La API está disponible' })
  live() {
    return this.getLiveStatus.execute();
  }
}
