export const QUOTE_ACCEPTANCE_REPOSITORY = Symbol('QUOTE_ACCEPTANCE_REPOSITORY');

export type AcceptQuoteFailure =
  | 'NOT_FOUND'
  | 'FORBIDDEN'
  | 'REQUEST_NOT_OPEN'
  | 'QUOTE_NOT_PENDING'
  | 'QUOTE_EXPIRED';

export type AcceptQuoteResult =
  | { accepted: true; jobId: string }
  | { accepted: false; reason: AcceptQuoteFailure };

export type AcceptQuoteInput = {
  quoteId: string;
  clientId: string;
};

export interface QuoteAcceptanceRepository {
  /**
   * The Prisma adapter is still pending. Once Quote and Job are available in the schema,
   * implement this as one transaction: verify ownership, OPEN/PENDING state and
   * expiresAt >= database time, then accept this quote, reject its pending siblings,
   * assign the request and create the job.
   */
  acceptPendingUnexpiredQuote(input: AcceptQuoteInput): Promise<AcceptQuoteResult>;
}