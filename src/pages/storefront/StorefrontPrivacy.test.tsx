// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { setLocale } from '../../shared/i18n/locale';
import { StorefrontPage } from './StorefrontPage';

beforeEach(() => {
  window.history.replaceState(null, '', '/');
  localStorage.clear();
  sessionStorage.clear();
  setLocale('uk');
  vi.stubGlobal('WebSocket', undefined);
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
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
});

afterEach(() => {
  cleanup();
  window.history.replaceState(null, '', '/');
  setLocale('uk');
  vi.unstubAllGlobals();
});

it('opens a direct privacy URL in either language and keeps the footer dialogs available', async () => {
  window.history.replaceState(null, '', '/privacy');
  const { container, unmount } = render(<StorefrontPage />);
  const heading = screen.getByRole('heading', { level: 1, name: 'Політика конфіденційності' });
  expect(document.activeElement).toBe(heading);
  expect(screen.queryByRole('link', { name: 'До каталогу' })).toBeNull();
  expect(screen.queryByRole('textbox', { name: 'Ваш email' })).toBeNull();
  expect(container.querySelector('.store-site--privacy')).not.toBeNull();
  expect(container.querySelector('.brand-actor, .request-loader')).toBeNull();
  expect(within(screen.getByRole('banner')).getByRole('img', { name: 'VIEUX FOU' })).toBeTruthy();
  expect(screen.getByRole('link', { name: /№ 2297-VI/ }).getAttribute('href')).toBe(
    'https://zakon.rada.gov.ua/laws/show/2297-17#Text',
  );
  expect(screen.getByRole('link', { name: /№ 675-VIII/ }).getAttribute('href')).toBe(
    'https://zakon.rada.gov.ua/laws/show/675-19#Text',
  );
  fireEvent.click(screen.getByRole('button', { name: 'Доставка й повернення' }));
  expect(screen.getByRole('dialog', { name: 'Доставка й повернення' })).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Закрити вікно' }));
  expect(screen.queryByRole('dialog')).toBeNull();
  await waitFor(() => expect(screen.queryByRole('status')).toBeNull());

  act(() => setLocale('en'));
  expect(screen.getByRole('heading', { name: 'Privacy policy' })).toBeTruthy();
  expect(window.location.pathname).toBe('/privacy');
  unmount();
  render(<StorefrontPage />);
  expect(screen.getByRole('heading', { name: 'Privacy policy' })).toBeTruthy();
  await waitFor(() => expect(screen.queryByRole('status')).toBeNull());
});

it('opens a linked policy section and marks it in the contents', async () => {
  window.history.replaceState(null, '', '/privacy#privacy-rights');
  vi.stubGlobal('scrollTo', vi.fn());
  render(<StorefrontPage />);

  const contents = screen.getByRole('navigation', { name: 'Зміст' });
  const link = within(contents).getByRole('link', { name: 'Ваші права та звернення' });
  const section = screen.getByRole('region', { name: 'Ваші права та звернення' });
  expect(link.getAttribute('href')).toBe(`#${section.id}`);
  expect(link.getAttribute('aria-current')).toBe('location');
  expect(document.activeElement).toBe(section);
  expect(window.scrollTo).toHaveBeenCalledWith(expect.objectContaining({ behavior: 'instant' }));
  await waitFor(() => expect(vi.mocked(fetch)).toHaveBeenCalledTimes(2));
});

it('follows both links and restores the storefront and privacy with browser Back and Forward', async () => {
  const user = userEvent.setup();
  window.history.replaceState(null, '', '/?view=wishlist');
  const { container } = render(<StorefrontPage />);
  await screen.findByText('В обраному ще немає товарів');
  const signup = within(screen.getByRole('region', { name: 'Підписка на оновлення' }));
  const email = signup.getByRole<HTMLInputElement>('textbox', { name: 'Ваш email' });
  await user.type(email, 'reader@example.test');
  await user.click(signup.getByRole('checkbox'));
  await user.click(signup.getByRole('link', { name: 'Докладніше' }));
  expect(window.location.pathname).toBe('/privacy');
  expect(screen.getByRole('heading', { name: 'Політика конфіденційності' })).toBeTruthy();
  expect(container.querySelector('.brand-actor')).toBeNull();
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(screen.getByRole('link', { name: 'Конфіденційність' }).getAttribute('aria-current')).toBe(
    'page',
  );

  window.history.back();
  await screen.findByRole('heading', { name: 'Обране' });
  expect(window.location.search).toBe('?view=wishlist');
  expect(container.querySelector('.brand-actor')).not.toBeNull();
  expect(email.value).toBe('reader@example.test');
  expect(signup.getByRole<HTMLInputElement>('checkbox').checked).toBe(true);
  expect(document.activeElement).toBe(signup.getByRole('link', { name: 'Докладніше' }));
  await user.click(screen.getByRole('button', { name: 'Про бренд' }));
  expect(screen.getByRole('dialog', { name: 'Про магазин' })).toBeTruthy();

  window.history.forward();
  await screen.findByRole('heading', { name: 'Політика конфіденційності' });
  expect(screen.queryByRole('dialog')).toBeNull();
  window.history.back();
  await screen.findByRole('heading', { name: 'Обране' });

  await user.click(screen.getByRole('link', { name: 'Конфіденційність' }));
  expect(window.location.pathname).toBe('/privacy');
  await user.click(
    within(screen.getByRole('banner')).getByRole('link', { name: 'Vieux Fou — головна' }),
  );
  expect(window.location.pathname).toBe('/');
  expect(screen.getByRole('heading', { name: 'The Four Horseman' })).toBeTruthy();
  expect(vi.mocked(fetch)).toHaveBeenCalledTimes(2);
});
