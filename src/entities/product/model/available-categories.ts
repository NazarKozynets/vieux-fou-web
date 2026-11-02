import { categories } from './categories';
import type { Product } from './types';
export function getAvailableCategories(products: readonly Pick<Product, 'category'>[]) {
  const present = new Set(products.map((product) => product.category));
  return categories.filter((category) => category.id === 'all' || present.has(category.id));
}
