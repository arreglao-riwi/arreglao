import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/infrastructure/database/prisma/prisma.service.js';
import type {
  AcceptQuoteInput,
  AcceptQuoteResult,
  QuoteAcceptanceRepository,
} from '../application/ports/quote-acceptance.repository.js';

@Injectable()
export class PrismaQuoteAcceptanceRepository implements QuoteAcceptanceRepository {
  constructor(private readonly prisma: PrismaService) {}

  acceptPendingUnexpiredQuote(input: AcceptQuoteInput): Promise<AcceptQuoteResult> {
    return this.prisma.$transaction(async (transaction) => {
      const quote = await transaction.quote.findUnique({
        where: { id: input.quoteId },
        select: { id: true, requestId: true },
      });
      if (!quote) return { accepted: false, reason: 'NOT_FOUND' };

      // Serializing accepts on the parent request prevents two quotes winning concurrently.
      const lockedRequests = await transaction.$queryRaw<Array<{ id: string }>>`
        SELECT id FROM service_requests WHERE id = ${quote.requestId}::uuid FOR UPDATE
      `;
      if (lockedRequests.length === 0) return { accepted: false, reason: 'NOT_FOUND' };

      const request = await transaction.serviceRequest.findUnique({
        where: { id: quote.requestId },
        select: { clientId: true, status: true },
      });
      if (!request) return { accepted: false, reason: 'NOT_FOUND' };
      if (request.clientId !== input.clientId) return { accepted: false, reason: 'FORBIDDEN' };
      if (request.status !== 'OPEN') return { accepted: false, reason: 'REQUEST_NOT_OPEN' };

      const currentQuote = await transaction.quote.findUnique({
        where: { id: input.quoteId },
        select: { status: true },
      });
      if (!currentQuote) return { accepted: false, reason: 'NOT_FOUND' };
      if (currentQuote.status !== 'PENDING') return { accepted: false, reason: 'QUOTE_NOT_PENDING' };

      // Use PostgreSQL's clock so expiry behavior does not depend on the API server's clock.
      const expiry = await transaction.$queryRaw<Array<{ is_unexpired: boolean }>>`
        SELECT expires_at >= NOW() AS is_unexpired
        FROM quotes
        WHERE id = ${input.quoteId}::uuid AND request_id = ${quote.requestId}::uuid
      `;
      if (!expiry[0]?.is_unexpired) return { accepted: false, reason: 'QUOTE_EXPIRED' };

      const accepted = await transaction.quote.updateMany({
        where: { id: input.quoteId, requestId: quote.requestId, status: 'PENDING' },
        data: { status: 'ACCEPTED' },
      });
      if (accepted.count !== 1) return { accepted: false, reason: 'QUOTE_NOT_PENDING' };

      await transaction.quote.updateMany({
        where: { requestId: quote.requestId, id: { not: input.quoteId }, status: 'PENDING' },
        data: { status: 'REJECTED' },
      });

      const assigned = await transaction.serviceRequest.updateMany({
        where: { id: quote.requestId, status: 'OPEN' },
        data: { status: 'ASSIGNED' },
      });
      if (assigned.count !== 1) {
        // Throwing aborts the transaction so no quote can remain partially accepted.
        throw new Error('Service request changed while accepting quote');
      }

      const job = await transaction.job.create({
        data: { requestId: quote.requestId, acceptedQuoteId: input.quoteId, status: 'ASSIGNED' },
        select: { id: true },
      });

      return { accepted: true, jobId: job.id };
    });
  }
}