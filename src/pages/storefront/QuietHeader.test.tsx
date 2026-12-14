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
  await screen.findByRole('region', { name: 'Товари на сцені' });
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
  const view = within(screen.getByRole('group', { name: 'Catalogue view' }));
  expect(view.getByRole('button', { name: 'Scene' }).getAttribute('aria-pressed')).toBe('true');
  fireEvent.click(view.getByRole('button', { name: 'Cards' }));
  expect(view.getByRole('button', { name: 'Cards' }).getAttribute('aria-pressed')).toBe('true');
  expect(screen.getByRole('img', { name: 'Contrast-trim sweater' }).getAttribute('src')).toContain(
    '/the-four-horseman/ecru-768.webp',
  );
  expect(document.body.textContent).not.toMatch(/Free delivery|T-shirts and knitwear/);
  fireEvent.click(screen.getByRole('button', { name: 'View Contrast-trim sweater' }));
  expect(screen.getByRole('dialog').textContent).toContain('6,000 ₴');
});

it('keeps categories in the filter panel and clears filters on reset', async () => {
  render(<StorefrontPage />);
  await screen.findByRole('region', { name: 'Товари на сцені' });
  expect(screen.getByRole('group', { name: 'Вигляд каталогу' })).toBeTruthy();
  expect(screen.queryByRole('group', { name: 'Вибрати категорію' })).toBeNull();
  expect(screen.queryByText(/^Товарів:\s*1$/)).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Фільтри' }));
  expect(screen.queryByRole('searchbox')).toBeNull();
  const panel = within(screen.getByRole('complementary', { name: 'Фільтри товарів' }));
  const categories = within(panel.getByRole('group', { name: 'Категорія' }));
  expect(categories.queryByRole('button', { name: /^Футболки/ })).toBeNull();
  const sweaters = categories.getByRole('button', { name: /^Светри/ });
  fireEvent.click(sweaters);
  const size = panel.getByRole<HTMLInputElement>('checkbox', { name: 'XS' });
  fireEvent.click(size);
  expect(screen.getByRole('heading', { name: 'Товарів не знайдено' })).toBeTruthy();
  expect(screen.queryByRole('region', { name: 'Товари на сцені' })).toBeNull();
  expect(sweaters.getAttribute('aria-pressed')).toBe('true');
  fireEvent.click(panel.getByRole('button', { name: 'Скинути фільтри' }));
  expect(size.checked).toBe(false);
  expect(categories.getByRole('button', { name: /^Усі товари/ }).getAttribute('aria-pressed')).toBe(
    'true',
  );
  expect(screen.getByRole('region', { name: 'Товари на сцені' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Сцена' }).getAttribute('aria-pressed')).toBe('true');
});

it('opens the exact campaign variant from its pin and retains the filtered results in both views', async () => {
  const blackTee: Product = {
    ...knit,
    id: 'vf-tee-01',
    modelId: 'vf-tee',
    modelName: 'Футболка Le Fou',
    slug: 'le-fou-tee',
    name: 'Чёрная футболка',
    category: 'tees',
    color: 'Чёрный',
    colorHex: '#20201f',
    image: '/images/clo/tee-noir-front.webp',
    price: 1800,
  };
  const whiteTee: Product = {
    ...blackTee,
    id: 'vf-tee-02',
    slug: 'le-fou-tee-blanc',
    name: 'Белая футболка',
    sizes: ['L'],
    color: 'Белый',
    colorHex: '#eeede7',
    image: '/images/clo/tee-blanc-front.webp',
  };
  products = [knit, blackTee, whiteTee];
  render(<StorefrontPage />);
  const scene = await screen.findByRole('region', { name: 'Товари на сцені' });
  expect(screen.queryByRole('heading', { name: 'Футболка Le Fou' })).toBeNull();
  const pin = within(scene).getByRole('button', { name: 'Показати Футболка Le Fou · Чорний' });
  fireEvent.click(pin);
  expect(pin.getAttribute('aria-pressed')).toBe('true');
  const preview = within(scene).getByRole('group', { name: 'Футболка Le Fou' });
  expect(within(preview).getByText('Чорний')).toBeTruthy();
  expect(within(preview).getByText(/1\s800/)).toBeTruthy();
  fireEvent.click(within(preview).getByRole('button', { name: 'Закрити перегляд товару' }));
  expect(pin.getAttribute('aria-pressed')).toBe('false');
  expect(document.activeElement).toBe(pin);

  fireEvent.click(screen.getByRole('button', { name: 'Фільтри' }));
  const size = screen.getByRole<HTMLInputElement>('checkbox', { name: 'L' });
  fireEvent.click(size);
  expect(screen.queryByRole('region', { name: 'Товари на сцені' })).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Усі товари в картках' }));
  expect(screen.getByRole('button', { name: 'Картки' }).getAttribute('aria-pressed')).toBe('true');
  expect(size.checked).toBe(true);
  const white = screen.getByRole('img', { name: 'Біла футболка' });
  expect(white.getAttribute('src')).not.toContain('/the-four-horseman/');
});

it('has no assortment promises with an empty catalog', async () => {
  products = [];
  render(<StorefrontPage />);
  await screen.findByRole('heading', { name: 'Товарів не знайдено' });
  fireEvent.click(screen.getByRole('button', { name: 'Фільтри' }));
  const categories = within(screen.getByRole('group', { name: 'Категорія' }));
  expect(categories.getAllByRole('button')).toHaveLength(1);
  expect(categories.getByRole('button', { name: /^Усі товари/ })).toBeTruthy();
});

it('preserves a favorite through reload and language changes and removes it on a second click', async () => {
  const first = render(<StorefrontPage />);
  fireEvent.click(screen.getByRole('button', { name: 'Картки' }));
  await screen.findByRole('heading', { name: 'Светр із кантом' });
  fireEvent.click(screen.getByRole('button', { name: 'До обраного: Светр із кантом' }));
  expect(
    screen
      .getByRole('button', { name: 'Прибрати з обраного: Светр із кантом' })
      .getAttribute('aria-pressed'),
  ).toBe('true');
  first.unmount();
  render(<StorefrontPage />);
  fireEvent.click(screen.getByRole('button', { name: 'Картки' }));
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
