// @vitest-environment jsdom
import { afterEach, beforeAll, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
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
afterEach(cleanup);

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
  fireEvent.click(screen.getByRole('button', { name: 'M' }));
  fireEvent.click(screen.getByRole('button', { name: 'Вид сзади' }));
  expect(
    screen
      .getByRole('img', { name: 'Maille Ligne — Écru / Bordeaux, вид сзади' })
      .getAttribute('src'),
  ).toBe('/images/clo/maille-ligne-back.webp');
  fireEvent.click(screen.getByRole('button', { name: /добавить в корзину/i }));
  expect(addedSize).toBe('M');
  fireEvent.click(screen.getByRole('button', { name: 'Вид спереди' }));
  expect(
    screen
      .getByRole('img', { name: 'Maille Ligne — Écru / Bordeaux, вид спереди' })
      .getAttribute('src'),
  ).toBe('/images/clo/maille-ligne-front.webp');
});
