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
  * The Prisma adapter serializes accepts by locking the parent request and performs
  * ownership, OPEN/PENDING, and database-clock expiry checks before atomically
  * accepting this quote, rejecting siblings, assigning the request, and creating the job.
   */
  acceptPendingUnexpiredQuote(input: AcceptQuoteInput): Promise<AcceptQuoteResult>;
}