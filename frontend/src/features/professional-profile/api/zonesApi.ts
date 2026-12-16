import { apiClient } from "../../../shared/api/apiClient";

export type ServiceZone = {
  id: number;
  city: string;
  sectorName: string;
};

type ZoneResponse = {
  id: number;
  city: string;
  sectorName?: string;
  sector_name?: string;
};

export const zonesApi = {
  async getAll(): Promise<ServiceZone[]> {
    const response = await apiClient.get<unknown>("zones");

    if (!Array.isArray(response)) {
      throw new TypeError("El catálogo de zonas tiene un formato inválido.");
    }

    return response.map((item): ServiceZone => {
      if (typeof item !== "object" || item === null) {
        throw new TypeError("El catálogo de zonas tiene un formato inválido.");
      }

      const zone = item as ZoneResponse;
      const sectorName = zone.sectorName ?? zone.sector_name;
      if (
        !Number.isInteger(zone.id) ||
        typeof zone.city !== "string" ||
        typeof sectorName !== "string"
      ) {
        throw new TypeError("El catálogo de zonas tiene un formato inválido.");
      }

      return { id: zone.id, city: zone.city, sectorName };
    });
  },
};
