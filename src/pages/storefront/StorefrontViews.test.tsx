// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { StorefrontPage } from './StorefrontPage';
import { setLocale } from '../../shared/i18n/locale';

beforeEach(() => {
  vi.stubGlobal('WebSocket', undefined);
  localStorage.clear();
  sessionStorage.clear();
  setLocale('uk');
  window.history.replaceState(null, '', '/');
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) =>
      Response.json(
        url.endsWith('/products')
          ? []
          : { currency: 'UAH', shippingPrice: 150, freeShippingFrom: 5000 },
      ),
    ),
  );
  HTMLElement.prototype.scrollIntoView = vi.fn();
});
afterEach(() => {
  cleanup();
  window.history.replaceState(null, '', '/');
  vi.unstubAllGlobals();
});

it('shares the catalog scenery and one persistent actor across wishlist and order history', async () => {
  const { container } = render(<StorefrontPage />);
  await screen.findByText('Товарів не знайдено');
  const actor = container.querySelector('.brand-actor');
  const nav = within(screen.getByRole('navigation', { name: 'Розділи магазину' }));

  fireEvent.click(nav.getByRole('link', { name: 'Обране' }));
  expect(screen.getByRole('heading', { level: 1, name: 'Обране' })).toBeTruthy();
  expect(screen.queryByRole('region', { name: 'Образи колекції' })).toBeNull();
  expect(container.querySelector('.store-intro--compact')).toBeNull();
  expect(container.querySelector('.brand-actor')).toBe(actor);

  fireEvent.click(nav.getByRole('link', { name: 'Замовлення' }));
  expect(screen.getByRole('heading', { level: 1, name: 'Історія замовлень' })).toBeTruthy();
  expect(screen.getByText('У вас поки немає збережених замовлень')).toBeTruthy();
  expect(nav.getByRole('link', { name: 'Замовлення' }).getAttribute('aria-current')).toBe('page');
  expect(container.querySelectorAll('.brand-actor')).toHaveLength(1);
  expect(container.querySelector('.brand-actor')).toBe(actor);

  act(() => setLocale('en'));
  expect(screen.getByRole('heading', { level: 1, name: 'Order history' })).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Back to collection' }));
  expect(screen.getByRole('heading', { level: 1, name: 'The Four Horseman' })).toBeTruthy();
  expect(screen.getByRole('region', { name: 'Collection looks' })).toBeTruthy();
  expect(container.querySelector('.brand-actor')).toBe(actor);
  expect(vi.mocked(fetch)).toHaveBeenCalledTimes(2);
});

it('opens a bookmarked history view, keeps saved prices and handles browser Back without refetching', async () => {
  const receipt = {
    id: 'f73a7bce-a342-4d15-9951-29c7ba5d0356',
    number: 'VF-SAVED',
    status: 'placed',
    createdAt: '2026-11-02T12:00:00.000Z',
    currency: 'UAH',
    subtotal: 1800,
    shipping: 150,
    total: 1950,
    items: [
      {
        productId: 'removed-product',
        name: 'Saved garment',
        size: 'M',
        quantity: 1,
        unitPrice: 1800,
      },
    ],
    paymentMethod: 'cod',
  };
  localStorage.setItem('vf-order-history-v1', JSON.stringify({ version: 1, orders: [receipt] }));
  window.history.replaceState(null, '', '/?view=orders');
  const { container } = render(<StorefrontPage />);
  expect(screen.getByRole('heading', { level: 1, name: 'Історія замовлень' })).toBeTruthy();
  const saved = screen.getByRole('article', { name: 'VF-SAVED' });
  expect(within(saved).getByText('Saved garment')).toBeTruthy();
  expect(within(saved).getByText('Замовлення збережено')).toBeTruthy();
  expect(within(saved).queryByRole('img')).toBeNull();
  expect(container.querySelector('.history-order-total')?.textContent).toContain('1 950');
  const actor = container.querySelector('.brand-actor');
  act(() => {
    window.history.replaceState(null, '', '/?view=wishlist');
    window.dispatchEvent(new PopStateEvent('popstate'));
  });
  expect(screen.getByRole('heading', { level: 1, name: 'Обране' })).toBeTruthy();
  expect(container.querySelector('.brand-actor')).toBe(actor);
  await screen.findByText('В обраному ще немає товарів');
  expect(vi.mocked(fetch)).toHaveBeenCalledTimes(2);
});

it('handles the home link once and leaves modified clicks to the browser', async () => {
  window.history.replaceState(null, '', '/?view=orders');
  render(<StorefrontPage />);
  const home = screen.getByRole('link', { name: 'Vieux Fou — головна' });
  const modified = new MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey: true });
  act(() => {
    home.dispatchEvent(modified);
  });
  expect(modified.defaultPrevented).toBe(false);
  expect(new URLSearchParams(window.location.search).get('view')).toBe('orders');

  const ordinary = new MouseEvent('click', { bubbles: true, cancelable: true });
  act(() => {
    home.dispatchEvent(ordinary);
  });
  expect(ordinary.defaultPrevented).toBe(true);
  expect(new URLSearchParams(window.location.search).has('view')).toBe(false);
  expect(screen.getByRole('heading', { level: 1, name: 'The Four Horseman' })).toBeTruthy();
  await screen.findByText('Товарів не знайдено');
});
