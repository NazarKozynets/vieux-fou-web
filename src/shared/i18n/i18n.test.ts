// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';

afterEach(() => {
  localStorage.clear();
  vi.resetModules();
});

it('defaults to Ukrainian and persists only supported language choices', async () => {
  localStorage.setItem('vf-locale-v1', 'ru');
  const { getLocale, setLocale } = await import('./locale');
  expect(getLocale()).toBe('uk');
  setLocale('en');
  expect(localStorage.getItem('vf-locale-v1')).toBe('en');
  vi.resetModules();
  expect((await import('./locale')).getLocale()).toBe('en');
});

it('translates complete product and interface copy with interpolated values', async () => {
  const { translate } = await import('./locale');
  expect(translate('Коллекция', 'uk')).toBe('Колекція');
  expect(translate('Чёрная футболка', 'en')).toBe('Black T-shirt');
  expect(translate('Открыть корзину, товаров: {0}', 'en', { 0: 3 })).toBe('Open bag, items: 3');
});
