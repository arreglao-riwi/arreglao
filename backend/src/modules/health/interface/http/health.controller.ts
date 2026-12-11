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
  @ApiOperation({ summary: 'Comprueba que el proceso HTTP está activo' })
  @ApiOkResponse({ description: 'La API está disponible' })
  live() {
    return this.getLiveStatus.execute();
  }

  @Get('ready')
  @ApiOperation({ summary: 'Comprueba que la API puede usar la base de datos' })
  @ApiOkResponse({ description: 'La API y la base de datos están disponibles' })
  @ApiServiceUnavailableResponse({ description: 'La base de datos no está disponible' })
  ready() {
    return this.getReadyStatus.execute();
  }
}
