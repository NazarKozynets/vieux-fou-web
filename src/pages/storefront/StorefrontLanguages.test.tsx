// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { StorefrontPage as App } from './StorefrontPage';
import { setLocale } from '../../shared/i18n/locale';
import { money } from '../../shared/lib/money';
import { messages } from '../../shared/i18n/messages';

const product = {
  id: 'vf-tee-01',
  slug: 'le-fou-tee',
  name: 'Чёрная футболка',
  category: 'tees',
  price: 1800,
  color: 'Чёрный',
  colorHex: '#20201f',
  image: '/images/clo/tee-noir-front.webp',
  images: ['/images/clo/tee-noir-front.webp', '/images/clo/tee-noir-back.webp'],
  description: 'Футболка с логотипом спереди и надписью Vieux Fou на спине.',
  composition:
    'Демонстрационный образец. Точный состав и рекомендации по уходу будут указаны после утверждения материалов.',
  fit: 'Прилегающий прямой силуэт. Изображения показывают авторский образец; финальные мерки будут уточнены.',
  sizes: ['S', 'M', 'L'],
};

beforeEach(() => {
  vi.stubGlobal('WebSocket', undefined);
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
        ? [product]
        : { currency: 'UAH', shippingPrice: 150, freeShippingFrom: 5000 },
    ),
  );
});
afterEach(() => {
  cleanup();
  setLocale('uk');
  vi.unstubAllGlobals();
});

it('switches the whole storefront and metadata, including product copy, to English', async () => {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Картки' }));
  await screen.findByRole('heading', { name: 'Чорна футболка' });
  fireEvent.click(screen.getByRole('button', { name: /^Мова сайту(?: |$)/ }));
  fireEvent.click(screen.getByRole('menuitemradio', { name: 'EN' }));
  expect(screen.getByRole('heading', { name: 'The Four Horseman' })).toBeTruthy();
  expect(screen.getByRole('heading', { name: 'Black T-shirt' })).toBeTruthy();
  expect(document.documentElement.lang).toBe('en');
  expect(document.title).toBe('VIEUX FOU');
  expect(localStorage.getItem('vf-locale-v1')).toBe('en');
  expect(document.body.textContent).not.toMatch(/[А-Яа-яЁёІіЇїЄєҐґ]/);
  fireEvent.click(screen.getByRole('button', { name: 'View Black T-shirt' }));
  const dialog = screen.getByRole('dialog');
  expect(dialog.textContent).not.toMatch(/[А-Яа-яЁёІіЇїЄєҐґ]/);
  fireEvent.click(within(dialog).getByRole('button', { name: 'M' }));
  expect(within(dialog).queryByRole('menu')).toBeNull();
  expect(within(dialog).queryByRole('button', { name: 'Українська' })).toBeNull();
  act(() => setLocale('uk'));
  expect(within(dialog).getByRole('button', { name: 'M' }).getAttribute('aria-pressed')).toBe(
    'true',
  );
  expect(within(dialog).getByRole('button', { name: 'Додати до кошика' })).toBeTruthy();
});

it('keeps bag contents and entered checkout details across language changes', async () => {
  localStorage.setItem(
    'vf-cart-v1',
    JSON.stringify({ version: 1, items: [{ productId: product.id, size: 'M', quantity: 1 }] }),
  );
  render(<App />);
  await screen.findByRole('region', { name: 'Товари на сцені' });
  fireEvent.click(screen.getByRole('button', { name: 'Відкрити кошик, товарів: 1' }));
  fireEvent.click(screen.getByRole('button', { name: 'ОФОРМИТИ ЗАМОВЛЕННЯ' }));
  fireEvent.change(screen.getByLabelText('Ім’я та прізвище'), {
    target: { value: 'Олена Шевченко' },
  });
  const dialog = screen.getByRole('dialog');
  expect(within(dialog).queryByRole('button', { name: 'English' })).toBeNull();
  act(() => setLocale('en'));
  expect((screen.getByLabelText('Full name') as HTMLInputElement).value).toBe('Олена Шевченко');
  expect(screen.getByRole('button', { name: 'PLACE ORDER' })).toBeTruthy();
  expect(JSON.parse(localStorage.getItem('vf-cart-v1')!).items[0].quantity).toBe(1);
  act(() => setLocale('uk'));
  expect((screen.getByLabelText('Ім’я та прізвище') as HTMLInputElement).value).toBe(
    'Олена Шевченко',
  );
});

it('uses locale-specific price formatting and complete English dictionary entries', () => {
  expect(money(1800, 'en')).toBe('1,800 ₴');
  expect(money(1800, 'uk')).toBe('1\u00a0800 ₴');
  for (const [uk, en] of Object.values(messages)) {
    expect(uk.trim()).not.toBe('');
    expect(en).not.toMatch(/[А-Яа-яЁёІіЇїЄєҐґ]/);
  }
});
