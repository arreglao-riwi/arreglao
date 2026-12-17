import {
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { QUOTE_ACCEPTANCE_REPOSITORY } from '../ports/quote-acceptance.repository.js';
import type { QuoteAcceptanceRepository } from '../ports/quote-acceptance.repository.js';

@Injectable()
export class AcceptQuoteUseCase {
  constructor(
    @Inject(QUOTE_ACCEPTANCE_REPOSITORY)
    private readonly quoteAcceptanceRepository: QuoteAcceptanceRepository,
  ) {}

  async execute(input: { quoteId: string; clientId: string }): Promise<{ jobId: string }> {
    const result = await this.quoteAcceptanceRepository.acceptPendingUnexpiredQuote(input);
    if (result.accepted) return { jobId: result.jobId };

    switch (result.reason) {
      case 'NOT_FOUND':
        throw new NotFoundException('Quote not found');
      case 'FORBIDDEN':
        throw new ForbiddenException('Only the request owner can accept a quote');
      case 'REQUEST_NOT_OPEN':
        throw new ConflictException('The service request is no longer open');
      case 'QUOTE_NOT_PENDING':
        throw new ConflictException('The quote is no longer pending');
      case 'QUOTE_EXPIRED':
        throw new ConflictException('Expired quotes cannot be accepted');
    }
  }
}