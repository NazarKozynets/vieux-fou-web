import type { Category } from './types';

export const categories: { id: 'all' | Category; label: string }[] = [
  { id: 'all', label: 'Все вещи' },
  { id: 'knit', label: 'Трикотаж' },
  { id: 'tees', label: 'Футболки' },
];
