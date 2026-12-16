import { Controller, INestApplication, Module, Put, UseGuards } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { PrismaService } from '../../shared/infrastructure/database/prisma/prisma.service.js';
import { AuthModule } from './auth.module.js';
import { UserRole } from './domain/user-role.js';
import { CsrfGuard } from './interface/http/csrf.guard.js';
import { JwtAuthGuard } from './interface/http/jwt-auth.guard.js';
import { Roles } from './interface/http/roles.decorator.js';
import { RolesGuard } from './interface/http/roles.guard.js';

const JWT_SECRET = 'test-secret-with-at-least-thirty-two-characters';

@Controller('protected')
class ProtectedController {
  @Put()
  @UseGuards(JwtAuthGuard, RolesGuard, CsrfGuard)
  @Roles(UserRole.PROFESSIONAL)
  update() {
    return { updated: true };
  }
}

@Module({ imports: [AuthModule], controllers: [ProtectedController] })
class ConsumerModule {}

describe('AuthModule guards in other modules', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          isGlobal: true,
          ignoreEnvFile: true,
          load: [() => ({ JWT_SECRET })],
        }),
        ConsumerModule,
      ],
    })
      .overrideProvider(PrismaService)
      .useValue({})
      .compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.use(cookieParser());
    await app.init();
  });

  afterEach(async () => {
    await app?.close();
  });

  it('accepts the session and CSRF cookies on a route outside /auth', async () => {
    // The agent applies the cookie path rules, like a browser does.
    const agent = request.agent(app.getHttpServer());
    const token = await new JwtService().signAsync(
      { user_id: 'user-id', role: UserRole.PROFESSIONAL },
      { secret: JWT_SECRET },
    );
    agent.jar.setCookie(`arreglao_access_token=${token}; Path=/api/v1`, '127.0.0.1', '/');

    const csrf = await agent.get('/api/v1/auth/csrf').expect(200);

    await agent
      .put('/api/v1/protected')
      .set('X-CSRF-Token', csrf.body.csrfToken)
      .expect(200, { updated: true });
    await agent.put('/api/v1/protected').expect(403);
  });
});
