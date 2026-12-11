import type { Category, Product, Size } from '../../../entities/product/model/types';
import { categories } from '../../../entities/product/model/categories';
import { translate, type Locale } from '../../../shared/i18n/locale';

export type CatalogSort = 'featured' | 'price-asc' | 'price-desc';
export interface CatalogCriteria {
  category: 'all' | Category;
  query: string;
  sizes: Size[];
  minPrice: string;
  maxPrice: string;
  favoritesOnly: boolean;
  favorites: ReadonlySet<string>;
}

function normalize(value: string) {
  return value.normalize('NFKC').toLowerCase().replaceAll('ё', 'е');
}

export function filterProducts(
  products: Product[],
  filters: CatalogCriteria,
  sort: CatalogSort,
  locale: Locale = 'uk',
): Product[] {
  const words = normalize(filters.query).trim().split(/\s+/).filter(Boolean);
  const minimum = filters.minPrice === '' ? 0 : Number(filters.minPrice);
  const maximum = filters.maxPrice === '' ? Infinity : Number(filters.maxPrice);
  const visible = products.filter((product) => {
    if (
      (filters.category !== 'all' && product.category !== filters.category) ||
      (filters.favoritesOnly && !filters.favorites.has(product.id)) ||
      (filters.sizes.length && !filters.sizes.some((size) => product.sizes.includes(size))) ||
      !(product.price >= minimum && product.price <= maximum)
    )
      return false;
    // Most catalogue renders have no search text; avoid translating every product then.
    if (!words.length) return true;
    const categoryLabel =
      categories.find((category) => category.id === product.category)?.label ?? '';
    const text = normalize(
      [
        product.modelName ?? product.name,
        product.name,
        product.color,
        product.description,
        categoryLabel,
      ]
        .flatMap((value) => [value, translate(value, locale)])
        .join(' '),
    );
    return words.every((word) => text.includes(word));
  });
  if (sort === 'price-asc') visible.sort((a, b) => a.price - b.price);
  if (sort === 'price-desc') visible.sort((a, b) => b.price - a.price);
  return visible;
}
