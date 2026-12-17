import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { PrismaModule } from '../../shared/infrastructure/database/prisma/prisma.module.js';
import { JOB_LIFECYCLE_REPOSITORY } from '../jobs/application/ports/job-lifecycle.repository.js';
import { TransitionJobStatusUseCase } from '../jobs/application/use-cases/transition-job-status.use-case.js';
import { PrismaJobLifecycleRepository } from '../jobs/infrastructure/prisma-job-lifecycle.repository.js';
import { QUOTE_ACCEPTANCE_REPOSITORY } from '../quotes/application/ports/quote-acceptance.repository.js';
import { AcceptQuoteUseCase } from '../quotes/application/use-cases/accept-quote.use-case.js';
import { PrismaQuoteAcceptanceRepository } from '../quotes/infrastructure/prisma-quote-acceptance.repository.js';
import { QuotesJobsController } from './interface/http/quotes-jobs.controller.js';

@Module({
  imports: [AuthModule, PrismaModule],
  controllers: [QuotesJobsController],
  providers: [
    AcceptQuoteUseCase,
    TransitionJobStatusUseCase,
    { provide: QUOTE_ACCEPTANCE_REPOSITORY, useClass: PrismaQuoteAcceptanceRepository },
    { provide: JOB_LIFECYCLE_REPOSITORY, useClass: PrismaJobLifecycleRepository },
  ],
})
export class QuotesJobsModule {}