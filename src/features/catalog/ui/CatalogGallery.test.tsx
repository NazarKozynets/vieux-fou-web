// @vitest-environment jsdom
import { useState } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { Collection } from './Collection';
import { CatalogResults } from './CatalogResults';
import { ProductCard } from '../../../entities/product/ui/ProductCard';
import type { Category, Product } from '../../../entities/product/model/types';
import { setLocale } from '../../../shared/i18n/locale';

const knit: Product = {
  id: 'vf-knit-01',
  slug: 'knit',
  name: 'Свитер с кантом',
  category: 'knit',
  price: 3900,
  color: 'Молочный / бордовый',
  colorHex: '#54252f',
  image: '/images/clo/maille-ligne-front.webp',
  images: ['/images/clo/maille-ligne-front.webp', '/images/clo/maille-ligne-back.webp'],
  sizes: ['S', 'M'],
  description: '',
  composition: '',
  fit: '',
};
const products: Product[] = [
  knit,
  {
    ...knit,
    id: 'vf-knit-02',
    slug: 'monogram',
    name: 'Свитер с логотипом',
    image: '/images/clo/maille-monogram-front.webp',
    price: 4200,
  },
  {
    ...knit,
    id: 'vf-tee-01',
    slug: 'black-tee',
    name: 'Чёрная футболка',
    category: 'tees',
    image: '/images/clo/tee-noir-front.webp',
    price: 1800,
  },
  {
    ...knit,
    id: 'vf-tee-02',
    slug: 'white-tee',
    name: 'Белая футболка',
    category: 'tees',
    image: '/images/clo/tee-blanc-front.webp',
    price: 1800,
  },
];

beforeEach(() => setLocale('uk'));
afterEach(cleanup);

it('keeps every product purchasable and opens the actual item from its editorial detail', () => {
  const onSelect = vi.fn();
  render(
    <CatalogResults
      models={products.map((product) => ({ product, colors: 1, favorite: false }))}
      loading={false}
      error=""
      hasFavorites={false}
      favoritesOnly={false}
      onRetry={() => {}}
      onReset={() => {}}
      onFavorite={() => {}}
      onSelect={onSelect}
    />,
  );
  expect(screen.getAllByRole('article')).toHaveLength(4);
  expect(screen.queryByText('01')).toBeNull();
  expect(screen.queryByText('Лінія. Фактура. Деталь.')).toBeNull();
  expect(screen.queryByText(/VIEUX FOU \/ /)).toBeNull();
  const detail = screen.getByRole('figure', { name: /^Крупний план:/ });
  expect(detail.closest('article')).toBe(screen.getAllByRole('article')[0]);
  expect(within(detail).getByRole('img').getAttribute('src')).toBe(knit.image);
  fireEvent.click(within(detail).getByRole('button'));
  expect(onSelect).toHaveBeenCalledWith(knit);
  expect(screen.getAllByRole('button', { name: 'Вибрати розмір' })).toHaveLength(4);
});

it('keeps editorial details out of filtered and price-sorted shopping results', () => {
  function Catalog() {
    const [category, setCategory] = useState<'all' | Category>('all');
    return (
      <Collection
        products={products}
        loading={false}
        error=""
        onRetry={() => {}}
        category={category}
        onCategory={setCategory}
        favorites={new Set()}
        favoritesOnly={false}
        onShowAll={() => {}}
        onFavorite={() => {}}
        onSelect={() => {}}
      />
    );
  }
  render(<Catalog />);
  expect(screen.getByRole('figure', { name: /^Крупний план:/ })).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Фільтри' }));
  const categories = within(screen.getByRole('group', { name: 'Категорія' }));
  fireEvent.click(categories.getByRole('button', { name: /^Футболки/ }));
  expect(screen.queryByRole('figure', { name: /^Крупний план:/ })).toBeNull();
  expect(screen.getAllByRole('article')).toHaveLength(2);
  fireEvent.click(categories.getByRole('button', { name: /^Усі товари/ }));
  fireEvent.click(screen.getByRole('button', { name: /^Сортування(?: |$)/ }));
  fireEvent.click(screen.getByRole('menuitemradio', { name: 'Спочатку дешевші' }));
  expect(screen.queryByRole('figure', { name: /^Крупний план:/ })).toBeNull();
  expect(screen.getAllByRole('article')[0].textContent).toContain('Чорна футболка');
});

it('sorts wishlist models by the prices of their saved colors', () => {
  const black = { ...products[2], modelId: 'tee', modelName: 'Футболка Le Fou' };
  const white = { ...products[3], modelId: 'tee', modelName: 'Футболка Le Fou', price: 4900 };
  const onSelect = vi.fn();
  render(
    <Collection
      products={[black, white, knit]}
      loading={false}
      error=""
      onRetry={() => {}}
      category="all"
      onCategory={() => {}}
      favorites={new Set([white.id, knit.id])}
      favoritesOnly
      onShowAll={() => {}}
      onFavorite={() => {}}
      onSelect={onSelect}
    />,
  );
  fireEvent.click(screen.getByRole('button', { name: /^Сортування(?: |$)/ }));
  fireEvent.click(screen.getByRole('menuitemradio', { name: 'Спочатку дешевші' }));
  const [first, second] = screen.getAllByRole('article');
  expect(within(first).getByRole('heading', { name: 'Светр із кантом' })).toBeTruthy();
  fireEvent.click(within(second).getByRole('button', { name: 'Футболка Le Fou' }));
  expect(onSelect).toHaveBeenCalledWith(white);
});

it('falls back to the original product image when a prepared cutout fails', () => {
  const onOpen = vi.fn();
  render(
    <ProductCard product={knit} priority favorite={false} onFavorite={() => {}} onOpen={onOpen} />,
  );
  const image = screen.getByRole('img', { name: 'Светр із кантом' });
  expect(image.getAttribute('src')).toBe('/images/catalog/maille-ligne-front.png');
  fireEvent.error(image);
  expect(screen.getByRole('img', { name: 'Светр із кантом' }).getAttribute('src')).toBe(knit.image);
  fireEvent.click(screen.getByRole('button', { name: 'Вибрати розмір' }));
  expect(onOpen).toHaveBeenCalledOnce();
});

it('uses a new catalog item’s own image instead of borrowing a known garment', () => {
  const product = { ...knit, image: '/images/new-collection/new-knit.webp', images: undefined };
  render(
    <ProductCard product={product} favorite={false} onFavorite={() => {}} onOpen={() => {}} />,
  );
  expect(screen.getByRole('img').getAttribute('src')).toBe(product.image);
});

it.each([products[0], products[1]])(
  'uses the exact source garment for the $id editorial crop',
  (product) => {
    const onSelect = vi.fn();
    render(
      <CatalogResults
        models={[product, ...products.filter((item) => item.id !== product.id)].map((item) => ({
          product: item,
          colors: 1,
          favorite: false,
        }))}
        loading={false}
        error=""
        hasFavorites={false}
        favoritesOnly={false}
        onRetry={() => {}}
        onReset={() => {}}
        onFavorite={() => {}}
        onSelect={onSelect}
      />,
    );
    const detail = screen.getByRole('figure', { name: /^Крупний план:/ });
    expect(within(detail).getByRole('img').getAttribute('src')).toBe(product.image);
    fireEvent.click(within(detail).getByRole('button'));
    expect(onSelect).toHaveBeenCalledWith(product);
  },
);
