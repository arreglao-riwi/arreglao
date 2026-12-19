import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { PrismaService } from '../../../../shared/infrastructure/database/prisma/prisma.service.js';
import { CatalogRepository } from '../../application/ports/catalog.repository.js';
import { CatalogsModule } from '../../catalogs.module.js';

describe('CatalogsController', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [CatalogsModule] })
      .overrideProvider(PrismaService)
      .useValue({})
      .overrideProvider(CatalogRepository)
      .useValue({
        findZones: async () => [{ id: 4, city: 'Soledad', sectorName: 'Soledad Metropolitana' }],
        findCategories: async () => [{ id: 2, name: 'Plumbing', description: null }],
      })
      .compile();

    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('lists the zones without authentication', () => {
    return request(app.getHttpServer())
      .get('/zones')
      .expect(200, [{ id: 4, city: 'Soledad', sectorName: 'Soledad Metropolitana' }]);
  });

  it('lists the categories without authentication', () => {
    return request(app.getHttpServer())
      .get('/categories')
      .expect(200, [{ id: 2, name: 'Plumbing', description: null }]);
  });
});
