// @vitest-environment jsdom
import { afterEach, beforeAll, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import type { Product } from '../model/types';
import { ProductDetail } from './ProductDetail';
import { useFittingPublication } from '../../../shared/api/fitting-publication';

vi.mock('../../../shared/api/fitting-publication', () => ({
  useFittingPublication: vi.fn(() => ({ data: null, loading: false })),
}));

beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
});
afterEach(() => {
  cleanup();
  vi.mocked(useFittingPublication).mockReturnValue({ data: null, loading: false });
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

it('opens the matching prepared product in a new tab without losing the selected purchase size', () => {
  vi.mocked(useFittingPublication).mockReturnValue({
    data: {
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
    },
    loading: false,
  });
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
  const preview = screen.getByRole('link', { name: /3D/ });
  expect(preview.getAttribute('href')).toBe(
    '/fitting-preview?product=vf-knit-01&size=m&color=cream',
  );
  expect(preview.getAttribute('target')).toBe('_blank');
  expect(preview.getAttribute('rel')).toContain('noopener');
  expect(preview.getAttribute('aria-label')).toContain('новій вкладці');
  // The browser handles the link; selecting a size still belongs to this product dialog.
  fireEvent.click(screen.getByRole('button', { name: /додати до кошика/i }));
  expect(selected).toBe('M');
});
