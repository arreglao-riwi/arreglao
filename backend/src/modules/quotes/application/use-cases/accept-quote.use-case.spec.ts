import { ConflictException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { AcceptQuoteUseCase } from './accept-quote.use-case.js';
import { QuoteAcceptanceRepository } from '../ports/quote-acceptance.repository.js';

describe('AcceptQuoteUseCase', () => {
  const acceptPendingUnexpiredQuote = vi.fn();
  let useCase: AcceptQuoteUseCase;

  beforeEach(() => {
    vi.clearAllMocks();
    useCase = new AcceptQuoteUseCase({
      acceptPendingUnexpiredQuote,
    } as unknown as QuoteAcceptanceRepository);
  });

  it('returns the created job after the repository accepts the quote', async () => {
    acceptPendingUnexpiredQuote.mockResolvedValue({ accepted: true, jobId: 'job-1' });

    await expect(useCase.execute({ quoteId: 'quote-1', clientId: 'client-1' })).resolves.toEqual({
      jobId: 'job-1',
    });
    expect(acceptPendingUnexpiredQuote).toHaveBeenCalledWith({
      quoteId: 'quote-1',
      clientId: 'client-1',
    });
  });

  it.each([
    ['NOT_FOUND', NotFoundException],
    ['FORBIDDEN', ForbiddenException],
    ['REQUEST_NOT_OPEN', ConflictException],
    ['QUOTE_NOT_PENDING', ConflictException],
    ['QUOTE_EXPIRED', ConflictException],
  ] as const)('maps %s to the corresponding HTTP error', async (reason, errorType) => {
    acceptPendingUnexpiredQuote.mockResolvedValue({ accepted: false, reason });

    await expect(
      useCase.execute({ quoteId: 'quote-1', clientId: 'client-1' }),
    ).rejects.toBeInstanceOf(errorType);
  });
});