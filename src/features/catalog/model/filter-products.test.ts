import { describe, expect, it } from 'vitest';
import type { Product } from '../../../entities/product/model/types';
import { filterProducts, type CatalogCriteria } from './filter-products';

const products: Product[] = [
  {
    id: 'black',
    slug: 'black',
    name: 'Чёрная футболка',
    category: 'tees',
    price: 1800,
    color: 'Чёрный',
    colorHex: '#222',
    image: '/black.webp',
    sizes: ['XS', 'S'],
    description: 'С логотипом',
    composition: '',
    fit: '',
  },
  {
    id: 'white',
    slug: 'white',
    name: 'Белая футболка',
    category: 'tees',
    price: 1800,
    color: 'Белый',
    colorHex: '#fff',
    image: '/white.webp',
    sizes: ['M', 'L'],
    description: 'С логотипом',
    composition: '',
    fit: '',
  },
  {
    id: 'knit',
    slug: 'knit',
    name: 'Свитер с кантом',
    category: 'knit',
    price: 3900,
    color: 'Молочный / бордовый',
    colorHex: '#eee',
    image: '/knit.webp',
    sizes: ['S', 'M'],
    description: '',
    composition: '',
    fit: '',
  },
];
const defaults: CatalogCriteria = {
  category: 'all',
  query: '',
  sizes: [],
  minPrice: '',
  maxPrice: '',
  favoritesOnly: false,
  favorites: new Set(),
};

describe('catalog filtering', () => {
  it.each(['minPrice', 'maxPrice'] as const)(
    'does not match products against a malformed %s',
    (bound) => {
      expect(filterProducts(products, { ...defaults, [bound]: 'invalid' }, 'featured')).toEqual([]);
    },
  );
  it.each([
    ['uk', 'чорна футболка'],
    ['en', 'black t-shirt'],
    ['en', 't-shirts black'],
  ] as const)('searches translated product copy in %s', (locale, query) => {
    expect(
      filterProducts(products, { ...defaults, query }, 'featured', locale).map(
        (product) => product.id,
      ),
    ).toEqual(['black']);
  });
  it('combines search words, category, size and an inclusive price range', () => {
    const result = filterProducts(
      products,
      {
        ...defaults,
        category: 'knit',
        query: 'бордовый свитер',
        sizes: ['M'],
        minPrice: '1800',
        maxPrice: '3900',
      },
      'featured',
    );
    expect(result.map((product) => product.id)).toEqual(['knit']);
  });
  it('finds Cyrillic names regardless of case, ё spelling, or surrounding spaces', () => {
    expect(
      filterProducts(products, { ...defaults, query: '  ЧЕРНАЯ   ФУТБОЛКА ' }, 'featured').map(
        (product) => product.id,
      ),
    ).toEqual(['black']);
  });
  it('matches any selected available size and respects favorites', () => {
    const result = filterProducts(
      products,
      {
        ...defaults,
        sizes: ['XS', 'L'],
        favoritesOnly: true,
        favorites: new Set(['white', 'knit']),
      },
      'featured',
    );
    expect(result.map((product) => product.id)).toEqual(['white']);
  });
  it('sorts results without changing the loaded catalog', () => {
    expect(filterProducts(products, defaults, 'price-desc').map((product) => product.id)).toEqual([
      'knit',
      'black',
      'white',
    ]);
    expect(products.map((product) => product.id)).toEqual(['black', 'white', 'knit']);
  });
  it('returns no products when combined constraints cannot be met', () => {
    expect(
      filterProducts(products, { ...defaults, category: 'knit', sizes: ['XS'] }, 'featured'),
    ).toEqual([]);
  });
});
