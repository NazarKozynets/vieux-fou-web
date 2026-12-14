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
    sizes: [],
    minPrice: '',
    maxPrice: '',
    favoritesOnly: false,
    favorites: new Set(),
  };
  describe(`${count} products`, () => {
    test('filter throughput', async ({ bench }) => {
      const results = await bench.compare(
        bench('unfiltered', () => {
          filterProducts(products, criteria, 'featured');
        }),
        bench('size and price', () => {
          filterProducts(products, { ...criteria, sizes: ['M'], maxPrice: '2000' }, 'featured');
        }),
        { time: 200, iterations: 10 },
      );
      const metrics = (['unfiltered', 'size and price'] as const).map((name) => {
        const result = results.get(name);
        return { count, name, meanMs: result.latency.mean, throughput: result.throughput.mean };
      });
      for (const result of metrics) console.log(JSON.stringify(result));
      const output = new URL('../../../../.cache/quality-review/', import.meta.url);
      mkdirSync(output, { recursive: true });
      writeFileSync(new URL(`catalog-${count}.json`, output), JSON.stringify(metrics, null, 2));
    });
  });
}
