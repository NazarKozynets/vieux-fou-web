import type { Category } from './types';

export const categories: { id: 'all' | Category; label: string }[] = [
  { id: 'all', label: 'Все товары' },
  { id: 'knit', label: 'Свитеры' },
  { id: 'tees', label: 'Футболки' },
];
