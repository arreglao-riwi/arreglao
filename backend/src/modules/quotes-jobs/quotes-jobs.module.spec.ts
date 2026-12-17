import { Test } from '@nestjs/testing';
import { ConfigModule } from '@nestjs/config';
import { PrismaService } from '../../shared/infrastructure/database/prisma/prisma.service.js';
import { QuotesJobsModule } from './quotes-jobs.module.js';

describe('QuotesJobsModule', () => {
  it('resolves guards, use cases, and Prisma adapters when Nest compiles the module', async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [ConfigModule.forRoot({ isGlobal: true }), QuotesJobsModule],
    })
      .overrideProvider(PrismaService)
      .useValue({})
      .compile();

    expect(moduleRef).toBeDefined();
    await moduleRef.close();
  });
});