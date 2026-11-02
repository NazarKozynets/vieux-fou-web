import type { Category } from './types';

export type CatalogCategory = { id: 'all' | Category; label: string };
export const categories: CatalogCategory[] = [
  { id: 'all', label: 'Все товары' },
  { id: 'tees', label: 'Футболки' },
  { id: 'knit', label: 'Свитеры' },
];
