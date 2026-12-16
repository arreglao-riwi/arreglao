import { Injectable } from '@nestjs/common';
import { Zone } from '../../domain/zone.js';
import { CatalogRepository } from '../ports/catalog.repository.js';

@Injectable()
export class ListZonesUseCase {
  constructor(private readonly catalogRepository: CatalogRepository) {}

  execute(): Promise<Zone[]> {
    return this.catalogRepository.findZones();
  }
}
