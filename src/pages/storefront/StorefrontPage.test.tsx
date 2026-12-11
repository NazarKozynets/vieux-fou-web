// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { StorefrontPage } from './StorefrontPage';

beforeEach(() => {
  vi.stubGlobal('WebSocket', undefined);
  localStorage.clear();
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it('keeps persisted selections when store configuration fails after the catalog succeeds', async () => {
  const cart = { version: 1, items: [{ productId: 'saved-product', size: 'M', quantity: 2 }] };
  localStorage.setItem('vf-cart-v1', JSON.stringify(cart));
  localStorage.setItem('vf-favorites-v1', JSON.stringify(['saved-product']));
  vi.stubGlobal('fetch', async (url: string) =>
    url.endsWith('/products')
      ? Response.json([])
      : Response.json({ message: 'Store configuration unavailable' }, { status: 503 }),
  );
  render(<StorefrontPage />);
  await screen.findByText('Не вдалося виконати запит. Спробуйте ще раз.');
  await waitFor(() => expect(JSON.parse(localStorage.getItem('vf-cart-v1')!)).toEqual(cart));
  expect(JSON.parse(localStorage.getItem('vf-favorites-v1')!)).toEqual(['saved-product']);
  expect(screen.getByRole('button', { name: 'Відкрити кошик, товарів: 2' })).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Відкрити кошик, товарів: 2' }));
  expect(screen.queryByRole('button', { name: 'ОФОРМИТИ ЗАМОВЛЕННЯ' })).toBeNull();
});

it('preserves the cart when the server returns an unusable shipping policy', async () => {
  const cart = { version: 1, items: [{ productId: 'saved-product', size: 'M', quantity: 1 }] };
  localStorage.setItem('vf-cart-v1', JSON.stringify(cart));
  vi.stubGlobal('fetch', async (url: string) =>
    url.endsWith('/products')
      ? Response.json([])
      : Response.json({ currency: 'UAH', shippingPrice: -1, freeShippingFrom: 0 }),
  );
  render(<StorefrontPage />);
  await screen.findByText('Не вдалося завантажити умови доставки. Спробуйте ще раз.');
  expect(JSON.parse(localStorage.getItem('vf-cart-v1')!)).toEqual(cart);
});

it('scrolls favorites to its heading so the active view remains visible', async () => {
  vi.stubGlobal('fetch', async (url: string) =>
    Response.json(
      url.endsWith('/products')
        ? []
        : { currency: 'UAH', shippingPrice: 150, freeShippingFrom: 5000 },
    ),
  );
  render(<StorefrontPage />);
  await screen.findByRole('status');
  const showHeading = vi.fn();
  const showProducts = vi.fn();
  document.getElementById('collection')!.scrollIntoView = showHeading;
  document.getElementById('catalog-products')!.scrollIntoView = showProducts;

  fireEvent.click(screen.getByRole('button', { name: 'Показати обране' }));

  expect(screen.getByRole('heading', { name: 'Обране' })).toBeTruthy();
  expect(showHeading).toHaveBeenCalledOnce();
  expect(showProducts).not.toHaveBeenCalled();
});
