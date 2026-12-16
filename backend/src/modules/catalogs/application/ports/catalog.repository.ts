import { Category } from '../../domain/category.js';
import { Zone } from '../../domain/zone.js';

/** Abstract class instead of interface so Nest can use it as an injection token. */
export abstract class CatalogRepository {
  abstract findZones(): Promise<Zone[]>;
  abstract findCategories(): Promise<Category[]>;
}
