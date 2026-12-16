import { Module } from '@nestjs/common';
import { PrismaModule } from '../../shared/infrastructure/database/prisma/prisma.module.js';
import { CatalogRepository } from './application/ports/catalog.repository.js';
import { ListCategoriesUseCase } from './application/use-cases/list-categories.use-case.js';
import { ListZonesUseCase } from './application/use-cases/list-zones.use-case.js';
import { PrismaCatalogRepository } from './infrastructure/prisma-catalog.repository.js';
import { CatalogsController } from './interface/http/catalogs.controller.js';

@Module({
  imports: [PrismaModule],
  controllers: [CatalogsController],
  providers: [
    ListZonesUseCase,
    ListCategoriesUseCase,
    { provide: CatalogRepository, useClass: PrismaCatalogRepository },
  ],
})
export class CatalogsModule {}
