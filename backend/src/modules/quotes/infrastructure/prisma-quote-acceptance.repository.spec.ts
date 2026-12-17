import { PrismaService } from '../../../shared/infrastructure/database/prisma/prisma.service.js';
import { PrismaQuoteAcceptanceRepository } from './prisma-quote-acceptance.repository.js';

describe('PrismaQuoteAcceptanceRepository', () => {
  const quoteFindUnique = vi.fn();
  const quoteUpdateMany = vi.fn();
  const requestFindUnique = vi.fn();
  const requestUpdateMany = vi.fn();
  const jobCreate = vi.fn();
  const queryRaw = vi.fn();
  const transaction = {
    quote: { findUnique: quoteFindUnique, updateMany: quoteUpdateMany },
    serviceRequest: { findUnique: requestFindUnique, updateMany: requestUpdateMany },
    job: { create: jobCreate },
    $queryRaw: queryRaw,
  };
  let repository: PrismaQuoteAcceptanceRepository;

  beforeEach(() => {
    vi.clearAllMocks();
    const prisma = {
      $transaction: vi.fn((work: (tx: typeof transaction) => unknown) => work(transaction)),
    } as unknown as PrismaService;
    repository = new PrismaQuoteAcceptanceRepository(prisma);
    quoteFindUnique
      .mockResolvedValueOnce({ id: 'quote-1', requestId: 'request-1' })
      .mockResolvedValueOnce({ status: 'PENDING' });
    queryRaw.mockResolvedValueOnce([{ id: 'request-1' }]).mockResolvedValueOnce([{ is_unexpired: true }]);
    requestFindUnique.mockResolvedValue({ clientId: 'client-1', status: 'OPEN' });
    quoteUpdateMany.mockResolvedValue({ count: 1 });
    requestUpdateMany.mockResolvedValue({ count: 1 });
    jobCreate.mockResolvedValue({ id: 'job-1' });
  });

  it('accepts one quote atomically, rejects siblings, assigns the request and creates a job', async () => {
    await expect(repository.acceptPendingUnexpiredQuote({
      quoteId: 'quote-1',
      clientId: 'client-1',
    })).resolves.toEqual({ accepted: true, jobId: 'job-1' });

    expect(queryRaw).toHaveBeenCalledTimes(2);
    expect(quoteUpdateMany).toHaveBeenNthCalledWith(1, expect.objectContaining({
      where: { id: 'quote-1', requestId: 'request-1', status: 'PENDING' },
      data: { status: 'ACCEPTED' },
    }));
    expect(quoteUpdateMany).toHaveBeenNthCalledWith(2, expect.objectContaining({
      where: { requestId: 'request-1', id: { not: 'quote-1' }, status: 'PENDING' },
      data: { status: 'REJECTED' },
    }));
    expect(requestUpdateMany).toHaveBeenCalledWith({
      where: { id: 'request-1', status: 'OPEN' },
      data: { status: 'ASSIGNED' },
    });
    expect(jobCreate).toHaveBeenCalledWith({
      data: { requestId: 'request-1', acceptedQuoteId: 'quote-1', status: 'ASSIGNED' },
      select: { id: true },
    });
  });

  it('does not mutate anything when the database clock says the quote expired', async () => {
    queryRaw.mockReset();
    queryRaw.mockResolvedValueOnce([{ id: 'request-1' }]).mockResolvedValueOnce([{ is_unexpired: false }]);

    await expect(repository.acceptPendingUnexpiredQuote({
      quoteId: 'quote-1',
      clientId: 'client-1',
    })).resolves.toEqual({ accepted: false, reason: 'QUOTE_EXPIRED' });

    expect(quoteUpdateMany).not.toHaveBeenCalled();
    expect(requestUpdateMany).not.toHaveBeenCalled();
    expect(jobCreate).not.toHaveBeenCalled();
  });

  it('does not mutate a quote when a different client owns the request', async () => {
    requestFindUnique.mockResolvedValue({ clientId: 'other-client', status: 'OPEN' });

    await expect(repository.acceptPendingUnexpiredQuote({
      quoteId: 'quote-1',
      clientId: 'client-1',
    })).resolves.toEqual({ accepted: false, reason: 'FORBIDDEN' });

    expect(quoteUpdateMany).not.toHaveBeenCalled();
    expect(requestUpdateMany).not.toHaveBeenCalled();
    expect(jobCreate).not.toHaveBeenCalled();
  });
});