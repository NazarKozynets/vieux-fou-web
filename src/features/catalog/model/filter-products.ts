import type { Category, Product, Size } from '../../../entities/product/model/types';

export type CatalogSort = 'featured' | 'price-asc' | 'price-desc';
export interface CatalogCriteria {
  category: 'all' | Category;
  sizes: Size[];
  minPrice: string;
  maxPrice: string;
  favoritesOnly: boolean;
  favorites: ReadonlySet<string>;
}

export function filterProducts(
  products: Product[],
  filters: CatalogCriteria,
  sort: CatalogSort,
): Product[] {
  const minimum = filters.minPrice === '' ? 0 : Number(filters.minPrice);
  const maximum = filters.maxPrice === '' ? Infinity : Number(filters.maxPrice);
  const visible = products.filter(
    (product) =>
      (filters.category === 'all' || product.category === filters.category) &&
      (!filters.favoritesOnly || filters.favorites.has(product.id)) &&
      (!filters.sizes.length || filters.sizes.some((size) => product.sizes.includes(size))) &&
      product.price >= minimum &&
      product.price <= maximum,
  );
  if (sort === 'price-asc') visible.sort((a, b) => a.price - b.price);
  if (sort === 'price-desc') visible.sort((a, b) => b.price - a.price);
  return visible;
}
