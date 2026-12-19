import { Injectable } from '@nestjs/common';
import { Category } from '../../domain/category.js';
import { CatalogRepository } from '../ports/catalog.repository.js';

@Injectable()
export class ListCategoriesUseCase {
  constructor(private readonly catalogRepository: CatalogRepository) {}

  execute(): Promise<Category[]> {
    return this.catalogRepository.findCategories();
  }
}
