import { Test } from '@nestjs/testing';
import { ConfigModule } from '@nestjs/config';
import { PrismaService } from '../../shared/infrastructure/database/prisma/prisma.service.js';
import { ServiceRequestsModule } from './service-requests.module.js';

describe('ServiceRequestsModule', () => {
  it('resolves its controller guards and providers when Nest compiles the module', async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [ConfigModule.forRoot({ isGlobal: true }), ServiceRequestsModule],
    })
      .overrideProvider(PrismaService)
      .useValue({})
      .compile();

    expect(moduleRef).toBeDefined();
    await moduleRef.close();
  });
});