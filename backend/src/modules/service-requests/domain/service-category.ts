export const ServiceCategory = {
  AIR_CONDITIONING: 'air_conditioning',
  PLUMBING: 'plumbing',
  ELECTRICAL: 'electrical',
} as const;

export type ServiceCategory = (typeof ServiceCategory)[keyof typeof ServiceCategory];

export const serviceCategoryNames: Record<ServiceCategory, string> = {
  [ServiceCategory.AIR_CONDITIONING]: 'Aire Acondicionado',
  [ServiceCategory.PLUMBING]: 'Plomería',
  [ServiceCategory.ELECTRICAL]: 'Electricidad',
};

export function isServiceCategory(value: unknown): value is ServiceCategory {
  return Object.values(ServiceCategory).some((category) => category === value);
}