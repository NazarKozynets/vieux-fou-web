import { test, describe } from 'vitest';
import { mkdirSync, writeFileSync } from 'node:fs';
import type { Product } from '../../../entities/product/model/types';
import { filterProducts, type CatalogCriteria } from './filter-products';

for (const count of [4, 100, 1000]) {
  const products: Product[] = Array.from({ length: count }, (_, index) => ({
    id: `p-${index}`,
    slug: `p-${index}`,
    name: 'Чёрная футболка',
    category: 'tees',
    price: 1800 + index,
    color: 'Чёрный',
    colorHex: '#222',
    image: '/p.webp',
    sizes: ['S', 'M'],
    description: 'С логотипом',
    composition: '',
    fit: '',
  }));
  const criteria: CatalogCriteria = {
    category: 'all',
    query: '',
    sizes: [],
    minPrice: '',
    maxPrice: '',
    favoritesOnly: false,
    favorites: new Set(),
  };
  describe(`${count} products`, () => {
    test('filter throughput', async ({ bench }) => {
      const results = await bench.compare(
        bench('empty query', () => {
          filterProducts(products, criteria, 'featured', 'uk');
        }),
        bench('localized search', () => {
          filterProducts(products, { ...criteria, query: 'чорна футболка' }, 'featured', 'uk');
        }),
        { time: 200, iterations: 10 },
      );
      for (const name of ['empty query', 'localized search'] as const) {
        const result = results.get(name);
        console.log(
          JSON.stringify({
            count,
            name,
            meanMs: result.latency.mean,
            throughput: result.throughput.mean,
          }),
        );
      }
      const output = new URL('../../../../.cache/quality-review/', import.meta.url);
      mkdirSync(output, { recursive: true });
      writeFileSync(
        new URL(`catalog-${count}.json`, output),
        JSON.stringify(
          ['empty query', 'localized search'].map((name) => {
            const result = results.get(name as 'empty query' | 'localized search');
            return { count, name, meanMs: result.latency.mean, throughput: result.throughput.mean };
          }),
          null,
          2,
        ),
      );
    });
  });
}
