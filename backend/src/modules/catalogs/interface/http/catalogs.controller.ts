import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ListCategoriesUseCase } from '../../application/use-cases/list-categories.use-case.js';
import { ListZonesUseCase } from '../../application/use-cases/list-zones.use-case.js';
import { CategoryResponseDto, ZoneResponseDto } from './catalogs.dto.js';

@ApiTags('Catalogs')
@Controller()
export class CatalogsController {
  constructor(
    private readonly listZones: ListZonesUseCase,
    private readonly listCategories: ListCategoriesUseCase,
  ) {}

  @Get('zones')
  @ApiOperation({ summary: 'List the service zones, sorted by city and sector' })
  @ApiOkResponse({ type: ZoneResponseDto, isArray: true })
  zones(): Promise<ZoneResponseDto[]> {
    return this.listZones.execute();
  }

  @Get('categories')
  @ApiOperation({ summary: 'List the service categories, sorted by name' })
  @ApiOkResponse({ type: CategoryResponseDto, isArray: true })
  categories(): Promise<CategoryResponseDto[]> {
    return this.listCategories.execute();
  }
}
