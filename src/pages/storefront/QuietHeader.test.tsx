// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { StorefrontPage } from './StorefrontPage';
import { setLocale } from '../../shared/i18n/locale';
import type { Product } from '../../shared/api/types';

const knit: Product = {
  id: 'vf-knit-01',
  slug: 'maille-ligne',
  name: 'Свитер с кантом',
  category: 'knit',
  price: 3900,
  color: 'Молочный / бордовый',
  colorHex: '#eee',
  image: '/sample.webp',
  sizes: ['M'],
  description: '',
  composition: '',
  fit: '',
};
let products: Product[];
beforeEach(() => {
  vi.stubGlobal('WebSocket', undefined);
  products = [knit];
  localStorage.clear();
  setLocale('uk');
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
  vi.stubGlobal('fetch', async (url: string) =>
    Response.json(
      url.endsWith('/products')
        ? products
        : { currency: 'UAH', shippingPrice: 175, freeShippingFrom: 6000 },
    ),
  );
});
afterEach(() => {
  cleanup();
  setLocale('uk');
  vi.unstubAllGlobals();
});

it('keeps the header neutral and exposes the language control without a search or shipping strip', async () => {
  render(<StorefrontPage />);
  await screen.findByRole('heading', { name: 'Светр із кантом' });
  const header = within(screen.getByRole('banner'));
  expect(header.queryByRole('button', { name: 'Пошук товарів' })).toBeNull();
  expect(document.querySelector('.store-delivery-strip')).toBeNull();
  expect(document.querySelector('.store-intro-description')).toBeNull();
  expect(header.queryByRole('navigation')).toBeNull();
  const footer = within(screen.getByRole('contentinfo'));
  expect(footer.getByRole('switch', { name: 'Фонова анімація' }).getAttribute('aria-checked')).toBe(
    'true',
  );
  fireEvent.click(footer.getByRole('switch'));
  expect(localStorage.getItem('vf-background-motion-v1')).toBe('off');
  expect(document.querySelector('.brand-motion-settings')).toBeNull();

  fireEvent.click(header.getByRole('button', { name: /^Мова сайту(?: |$)/ }));
  fireEvent.click(screen.getByRole('menuitemradio', { name: 'EN' }));
  expect(document.documentElement.lang).toBe('en');
  expect(screen.getByRole('heading', { name: 'The Four Horseman' })).toBeTruthy();
  const lookbook = within(screen.getByRole('region', { name: 'Collection looks' }));
  expect(lookbook.getAllByRole('img')).toHaveLength(4);
  expect(lookbook.getByText('Burgundy')).toBeTruthy();
  expect(document.body.textContent).not.toMatch(/Free delivery|T-shirts and knitwear/);
  fireEvent.click(screen.getByRole('button', { name: 'View Contrast-trim sweater' }));
  expect(screen.getByRole('dialog').textContent).toContain('6,000 ₴');
});

it('shows only real categories, keeps them during search, and clears contextual search on reset', async () => {
  render(<StorefrontPage />);
  await screen.findByRole('heading', { name: 'Светр із кантом' });
  expect(screen.getByRole('region', { name: 'Образи колекції' })).toBeTruthy();
  const categories = within(screen.getByRole('group', { name: 'Вибрати категорію' }));
  expect(categories.queryByRole('button', { name: 'Футболки' })).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Фільтри' }));
  const search = screen.getByRole('searchbox', { name: 'Пошук у колекції' });
  fireEvent.change(search, { target: { value: 'nothing matches' } });
  expect(screen.getByRole('heading', { name: 'Товарів не знайдено' })).toBeTruthy();
  expect(screen.queryByRole('region', { name: 'Образи колекції' })).toBeNull();
  expect(categories.getByRole('button', { name: 'Светри' })).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Скинути фільтри' }));
  expect((search as HTMLInputElement).value).toBe('');
  expect(screen.getByRole('heading', { name: 'Светр із кантом' })).toBeTruthy();
  expect(screen.getByRole('region', { name: 'Образи колекції' })).toBeTruthy();
});

it('has no assortment promises with an empty catalog', async () => {
  products = [];
  render(<StorefrontPage />);
  await screen.findByRole('heading', { name: 'Товарів не знайдено' });
  const categories = within(screen.getByRole('group', { name: 'Вибрати категорію' }));
  expect(categories.getAllByRole('button')).toHaveLength(1);
  expect(categories.getByRole('button', { name: 'Усі товари' })).toBeTruthy();
});

it('preserves a favorite through reload and language changes and removes it on a second click', async () => {
  const first = render(<StorefrontPage />);
  await screen.findByRole('heading', { name: 'Светр із кантом' });
  fireEvent.click(screen.getByRole('button', { name: 'До обраного: Светр із кантом' }));
  expect(
    screen
      .getByRole('button', { name: 'Прибрати з обраного: Светр із кантом' })
      .getAttribute('aria-pressed'),
  ).toBe('true');
  first.unmount();
  render(<StorefrontPage />);
  await screen.findByRole('heading', { name: 'Светр із кантом' });
  expect(
    screen
      .getByRole('button', { name: 'Прибрати з обраного: Светр із кантом' })
      .getAttribute('aria-pressed'),
  ).toBe('true');
  fireEvent.click(screen.getByRole('button', { name: /^Мова сайту(?: |$)/ }));
  fireEvent.click(screen.getByRole('menuitemradio', { name: 'EN' }));
  fireEvent.click(
    screen.getByRole('button', { name: 'Remove from wishlist: Contrast-trim sweater' }),
  );
  expect(
    screen
      .getByRole('button', { name: 'Add to wishlist: Contrast-trim sweater' })
      .getAttribute('aria-pressed'),
  ).toBe('false');
});
