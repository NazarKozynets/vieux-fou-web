// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { Product } from '../../shared/api/types';
import { StorefrontPage } from './StorefrontPage';

class CatalogSocket {
  static OPEN = 1;
  static connections: CatalogSocket[] = [];
  readyState = 0;
  onopen?: () => void;
  onclose?: () => void;
  onmessage?: (frame: { data: string }) => void;

  constructor(readonly url: URL) {
    CatalogSocket.connections.push(this);
  }
  open() {
    this.readyState = CatalogSocket.OPEN;
    this.onopen?.();
  }
  message(type: string) {
    this.onmessage?.({ data: JSON.stringify({ type }) });
  }
  close() {
    this.readyState = 3;
    this.onclose?.();
  }
}

const black: Product = {
  id: 'vf-tee-01',
  slug: 'le-fou-tee',
  name: 'Чёрная футболка',
  modelId: 'vf-tee',
  modelName: 'Футболка Le Fou',
  color: 'Чёрный',
  colorHex: '#222222',
  category: 'tees',
  price: 1800,
  image: '/black-front.webp',
  images: ['/black-front.webp', '/black-back.webp'],
  sizes: ['M'],
  availability: [{ size: 'M', available: true }],
  measurements: [{ size: 'M', widthCm: 51.5, lengthCm: 67 }],
  description: 'Description',
  composition: 'Composition',
  fit: 'Fit',
};
const white: Product = {
  ...black,
  id: 'vf-tee-02',
  slug: 'le-fou-tee-blanc',
  name: 'Белая футболка',
  color: 'Белый',
  colorHex: '#eeeeee',
  price: 1900,
  image: '/white-front.webp',
  images: ['/white-front.webp', '/white-back.webp'],
  sizes: ['M', 'L'],
  availability: [
    { size: 'M', available: true },
    { size: 'L', available: false },
  ],
};

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  HTMLElement.prototype.scrollIntoView = vi.fn();
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
  CatalogSocket.connections = [];
  vi.stubGlobal('WebSocket', CatalogSocket);
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  window.history.replaceState(null, '', '/');
});

it('groups legacy color IDs, displays actual measurements and updates the detail and saved bag', async () => {
  localStorage.setItem('vf-favorites-v1', JSON.stringify([white.id]));
  localStorage.setItem(
    'vf-cart-v1',
    JSON.stringify({ version: 1, items: [{ productId: black.id, size: 'M', quantity: 1 }] }),
  );
  let whiteAvailable = true;
  const fetchMock = vi.fn(async (url: string) =>
    Response.json(
      url.endsWith('/products')
        ? [
            black,
            {
              ...white,
              availability: [
                { size: 'M', available: whiteAvailable },
                { size: 'L', available: false },
              ],
            },
          ]
        : { currency: 'UAH', shippingPrice: 150, freeShippingFrom: 5000 },
    ),
  );
  vi.stubGlobal('fetch', fetchMock);
  render(<StorefrontPage />);
  fireEvent.click(screen.getByRole('button', { name: 'Картки' }));

  const heading = await screen.findByRole('heading', { name: 'Футболка Le Fou' });
  expect(screen.getAllByRole('heading', { name: 'Футболка Le Fou' })).toHaveLength(1);
  const socket = CatalogSocket.connections[0];
  expect(socket.url.pathname).toBe('/api/realtime');
  fireEvent.click(within(heading).getByRole('button'));
  const detail = within(screen.getByRole('dialog'));
  fireEvent.click(detail.getByRole('button', { name: 'Білий' }));
  expect(detail.getByRole('img').getAttribute('src')).toBe('/white-front.webp');
  expect(detail.getByRole('button', { name: 'L — недоступний' }).hasAttribute('disabled')).toBe(
    true,
  );
  fireEvent.click(detail.getByRole('button', { name: 'Розмірна сітка' }));
  expect(detail.getByRole('table', { name: 'Мірки виробу' }).textContent).toContain('51,5');
  fireEvent.click(detail.getByRole('button', { name: 'M' }));
  fireEvent.click(detail.getByRole('button', { name: 'Додати до кошика' }));

  whiteAvailable = false;
  act(() => socket.open());
  await detail.findByRole('button', { name: 'M — недоступний', pressed: true });
  expect(detail.getByRole('button', { name: 'Додати до кошика' }).hasAttribute('disabled')).toBe(
    true,
  );
  fireEvent.click(detail.getByRole('button', { name: 'Перейти до кошика' }));
  const bag = within(screen.getByRole('dialog'));
  expect(bag.getByText('Чорний / M')).toBeTruthy();
  expect(bag.getByText('Білий / M')).toBeTruthy();
  expect(bag.getByText('Зараз недоступно')).toBeTruthy();
  expect(bag.getByRole('button', { name: 'ОФОРМИТИ ЗАМОВЛЕННЯ' }).hasAttribute('disabled')).toBe(
    true,
  );
  expect(JSON.parse(localStorage.getItem('vf-cart-v1')!).items).toEqual([
    { productId: black.id, size: 'M', quantity: 1 },
    { productId: white.id, size: 'M', quantity: 1 },
  ]);

  whiteAvailable = true;
  act(() => socket.message('orders.changed'));
  expect(bag.getByText('Зараз недоступно')).toBeTruthy();
  vi.useFakeTimers();
  act(() => socket.close());
  await act(() => vi.advanceTimersByTimeAsync(1000));
  expect(CatalogSocket.connections).toHaveLength(2);
  await act(async () => CatalogSocket.connections[1].open());
  vi.useRealTimers();
  expect(bag.queryByText('Зараз недоступно')).toBeNull();
  expect(bag.getByRole('button', { name: 'ОФОРМИТИ ЗАМОВЛЕННЯ' }).hasAttribute('disabled')).toBe(
    false,
  );

  whiteAvailable = false;
  act(() => CatalogSocket.connections[1].message('catalog.changed'));
  await waitFor(() => expect(bag.getByText('Зараз недоступно')).toBeTruthy());
  fireEvent.click(bag.getByRole('button', { name: /Видалити: .*Білий \/ M/ }));
  expect(bag.getByRole('button', { name: 'ОФОРМИТИ ЗАМОВЛЕННЯ' }).hasAttribute('disabled')).toBe(
    false,
  );
  expect(fetchMock.mock.calls.filter(([url]) => url.endsWith('/store-config'))).toHaveLength(1);
});

it('rereads an invalidated snapshot after HTTP recovers even while the socket stays open', async () => {
  let failNext = false;
  let available = true;
  vi.stubGlobal('fetch', async (url: string) => {
    if (!url.endsWith('/products'))
      return Response.json({ currency: 'UAH', shippingPrice: 150, freeShippingFrom: 5000 });
    if (failNext) {
      failNext = false;
      return Response.json({}, { status: 503 });
    }
    return Response.json([{ ...black, availability: [{ size: 'M', available }] }]);
  });
  render(<StorefrontPage />);
  fireEvent.click(screen.getByRole('button', { name: 'Картки' }));
  const heading = await screen.findByRole('heading', { name: 'Футболка Le Fou' });
  fireEvent.click(within(heading).getByRole('button'));
  const socket = CatalogSocket.connections[0];
  await act(async () => socket.open());

  vi.useFakeTimers();
  failNext = true;
  available = false;
  await act(async () => socket.message('catalog.changed'));
  const detail = within(screen.getByRole('dialog'));
  expect(detail.getByRole('button', { name: 'M' }).hasAttribute('disabled')).toBe(false);
  await act(() => vi.advanceTimersByTimeAsync(1000));
  expect(detail.getByRole('button', { name: 'M — недоступний' }).hasAttribute('disabled')).toBe(
    true,
  );
  expect(CatalogSocket.connections).toHaveLength(1);
});

it('uses the HTTP fallback when no WebSocket is available', async () => {
  vi.useFakeTimers();
  vi.stubGlobal('WebSocket', undefined);
  let available = false;
  vi.stubGlobal('fetch', async (url: string) =>
    Response.json(
      url.endsWith('/products')
        ? [{ ...black, availability: [{ size: 'M', available }] }]
        : { currency: 'UAH', shippingPrice: 150, freeShippingFrom: 5000 },
    ),
  );
  await act(async () => {
    render(<StorefrontPage />);
  });
  fireEvent.click(screen.getByRole('button', { name: 'Картки' }));
  fireEvent.click(
    within(screen.getByRole('heading', { name: 'Футболка Le Fou' })).getByRole('button'),
  );
  const detail = within(screen.getByRole('dialog'));
  expect(detail.getByRole('button', { name: 'M — недоступний' }).hasAttribute('disabled')).toBe(
    true,
  );
  available = true;
  await act(() => vi.advanceTimersByTimeAsync(15_000));
  expect(detail.getByRole('button', { name: 'M' }).hasAttribute('disabled')).toBe(false);
});

it('keeps the selected published color open and closes a model that is fully unpublished', async () => {
  let products = [black, white];
  vi.stubGlobal('fetch', async (url: string) =>
    Response.json(
      url.endsWith('/products')
        ? products
        : { currency: 'UAH', shippingPrice: 150, freeShippingFrom: 5000 },
    ),
  );
  render(<StorefrontPage />);
  fireEvent.click(screen.getByRole('button', { name: 'Картки' }));
  const heading = await screen.findByRole('heading', { name: 'Футболка Le Fou' });
  fireEvent.click(within(heading).getByRole('button'));
  const dialog = screen.getByRole('dialog');
  fireEvent.click(within(dialog).getByRole('button', { name: 'Білий' }));
  const socket = CatalogSocket.connections[0];
  await act(async () => socket.open());

  products = [white];
  await act(async () => socket.message('catalog.changed'));
  expect(screen.getByRole('dialog')).toBe(dialog);
  expect(within(dialog).getByRole('img').getAttribute('src')).toBe('/white-front.webp');

  products = [];
  await act(async () => socket.message('catalog.changed'));
  expect(screen.queryByRole('dialog')).toBeNull();

  products = [black, white];
  await act(async () => socket.message('catalog.changed'));
  expect(screen.getByRole('heading', { name: 'Футболка Le Fou' })).toBeTruthy();
  expect(screen.queryByRole('dialog')).toBeNull();
});
