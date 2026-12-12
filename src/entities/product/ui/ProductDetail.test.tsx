// @vitest-environment jsdom
import { afterEach, beforeAll, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import type { Product } from '../model/types';
import { ProductDetail } from './ProductDetail';

beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
});
beforeEach(() => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => Response.json({})),
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it('switches original front and back renders while preserving the selected size', () => {
  const product: Product = {
    id: 'vf-knit-01',
    slug: 'maille-ligne',
    name: 'Maille Ligne',
    category: 'knit',
    price: 3900,
    color: 'Écru / Bordeaux',
    colorHex: '#54252f',
    image: '/images/clo/maille-ligne-front.webp',
    images: ['/images/clo/maille-ligne-front.webp', '/images/clo/maille-ligne-back.webp'],
    sizes: ['S', 'M', 'L'],
    description: 'Оригинальный свитер',
    composition: 'Данные образца',
    fit: 'Свободный крой',
  };
  let addedSize = '';
  render(
    <ProductDetail
      product={product}
      config={{ currency: 'UAH', shippingPrice: 150, freeShippingFrom: 5000 }}
      onClose={() => {}}
      onAdd={(size) => {
        addedSize = size;
      }}
      onCart={() => {}}
    />,
  );
  expect(
    within(screen.getByRole('group', { name: 'Ракурси виробу' })).getAllByRole('button'),
  ).toHaveLength(2);
  fireEvent.click(screen.getByRole('button', { name: 'M' }));
  expect(screen.queryByRole('link', { name: /3D/ })).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Вигляд ззаду' }));
  expect(
    screen
      .getByRole('img', { name: 'Maille Ligne — Écru / Bordeaux, вигляд ззаду' })
      .getAttribute('src'),
  ).toBe('/images/clo/maille-ligne-back.webp');
  fireEvent.click(screen.getByRole('button', { name: /додати до кошика/i }));
  expect(addedSize).toBe('M');
  fireEvent.click(screen.getByRole('button', { name: 'Вигляд спереду' }));
  expect(
    screen
      .getByRole('img', { name: 'Maille Ligne — Écru / Bordeaux, вигляд спереду' })
      .getAttribute('src'),
  ).toBe('/images/clo/maille-ligne-front.webp');
});

it('opens at the uploaded cover even when it is separate from the gallery array', () => {
  const cover = '/api/catalog-images/a1ee68b4-8c8b-4ffd-bf0f-1e299fcde9e3.webp';
  const second = '/api/catalog-images/a25fd150-daed-4e09-8f9a-3a2376780c8d.webp';
  const product: Product = {
    id: 'gallery-test',
    slug: 'gallery-test',
    name: 'Le Fou',
    category: 'tees',
    price: 1800,
    color: 'Білий',
    colorHex: '#eeede7',
    image: cover,
    images: [second],
    sizes: ['M'],
    description: 'Опис',
    composition: 'Бавовна',
    fit: 'Вільна посадка',
  };
  render(
    <ProductDetail
      product={product}
      config={null}
      onClose={() => {}}
      onAdd={() => {}}
      onCart={() => {}}
    />,
  );
  expect(screen.getByRole('img', { name: /Фото 1$/ }).getAttribute('src')).toBe(cover);
  fireEvent.click(screen.getByRole('button', { name: 'Фото 2' }));
  expect(screen.getByRole('img', { name: /Фото 2$/ }).getAttribute('src')).toBe(second);
});

it('keeps buying available without exposing deferred 3D even when a publication exists', () => {
  vi.mocked(fetch).mockImplementation(async () =>
    Response.json({
      schemaVersion: 1,
      product: { id: 'vf-knit-01', name: { uk: 'Светр', en: 'Sweater' } },
      revision: '0123456789abcdef',
      variants: [
        {
          size: 'm',
          color: 'cream',
          catalogColor: 'Молочный / бордовый',
          colorName: { uk: 'Кремовий', en: 'Cream' },
          profiles: [],
        },
      ],
    }),
  );
  const product: Product = {
    id: 'vf-knit-01',
    slug: 'le-fou-tee-blanc',
    name: 'Белая футболка',
    category: 'tees',
    price: 1800,
    color: 'Молочный / бордовый',
    colorHex: '#f5f5f0',
    image: '/images/clo/tee-blanc-front.webp',
    sizes: ['S', 'M', 'L'],
    description: 'Данные образца',
    composition: 'Данные образца',
    fit: 'Свободный крой',
  };
  let selected = '';
  render(
    <ProductDetail
      product={product}
      config={null}
      onClose={() => {}}
      onAdd={(size) => {
        selected = size;
      }}
      onCart={() => {}}
    />,
  );
  fireEvent.click(screen.getByRole('button', { name: 'M' }));
  expect(screen.queryByRole('link', { name: /3D/ })).toBeNull();
  expect(fetch).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: /додати до кошика/i }));
  expect(selected).toBe('M');
});
