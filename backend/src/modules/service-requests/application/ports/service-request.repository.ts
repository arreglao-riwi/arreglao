export const SERVICE_REQUEST_REPOSITORY = Symbol('SERVICE_REQUEST_REPOSITORY');

export type ServiceZone = {
  id: number;
  city: string;
  sectorName: string;
};

export type HistoricalPrice = {
  amount: number;
  recordedAt: Date;
};

export type CreateServiceRequestData = {
  clientId: string;
  zoneId: number;
  suggestedCategoryId: number | null;
  serviceAddress: string;
  description: string;
  damagePhotoUrl: string | null;
  aiEstimatedMinPrice: number | null;
  aiEstimatedMaxPrice: number | null;
};

export type CreatedServiceRequest = CreateServiceRequestData & {
  id: string;
  status: 'OPEN';
  createdAt: Date;
};

/** Abstract infrastructure boundary so the use case remains testable without Prisma. */
export interface ServiceRequestRepository {
  findZone(zoneId: number): Promise<ServiceZone | null>;
  findCategoryId(categoryName: string): Promise<number | null>;
  findHistoricalPrices(categoryId: number, zoneId: number, limit: number): Promise<HistoricalPrice[]>;
  create(data: CreateServiceRequestData): Promise<CreatedServiceRequest>;
}