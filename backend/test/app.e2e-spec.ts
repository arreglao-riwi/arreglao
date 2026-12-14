import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { PrismaService } from './../src/shared/infrastructure/database/prisma/prisma.service.js';

describe('Health (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue({
        $queryRaw: async () => [{ '?column?': 1 }],
      })
      .compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api/v1');
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('/api/v1/health/live (GET)', () => {
    return request(app.getHttpServer())
      .get('/api/v1/health/live')
      .expect(200)
      .expect({
        status: 'ok',
        checks: {
          process: 'ok',
        },
      });
  });

  it('/api/v1/health/ready (GET)', () => {
    return request(app.getHttpServer())
      .get('/api/v1/health/ready')
      .expect(200)
      .expect({
        status: 'ok',
        checks: {
          process: 'ok',
          database: 'ok',
        },
      });
  });

  it('documents auth request bodies, response examples, and Bearer security', () => {
    const document = SwaggerModule.createDocument(
      app,
      new DocumentBuilder().addBearerAuth().build(),
    );
    const register = document.paths['/api/v1/auth/register']?.post;
    const login = document.paths['/api/v1/auth/login']?.post;
    const me = document.paths['/api/v1/auth/me']?.get;

    expect(register?.requestBody).toBeDefined();
    expect(login?.requestBody).toBeDefined();
    expect(JSON.stringify(document.components?.schemas?.RegisterRequestDto)).toContain('PROFESSIONAL');
    expect(JSON.stringify(register?.responses?.['201'])).toContain('accessToken');
    expect(JSON.stringify(login?.responses?.['200'])).toContain('accessToken');
    expect(JSON.stringify(me?.responses?.['200'])).toContain('user_id');
    expect(me?.security).toEqual([{ bearer: [] }]);
  });
});
