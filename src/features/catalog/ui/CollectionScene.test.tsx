// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { Product } from '../../../entities/product/model/types';
import { setLocale } from '../../../shared/i18n/locale';
import { CollectionScene } from './CollectionScene';

const knit: Product = {
  id: 'vf-knit-01',
  slug: 'maille-ligne',
  name: 'Свитер с кантом',
  category: 'knit',
  price: 3900,
  color: 'Молочный / бордовый',
  colorHex: '#eee',
  image: '/fixtures/ecru.webp',
  sizes: ['M'],
  description: '',
  composition: '',
  fit: '',
};
const tee: Product = {
  ...knit,
  id: 'vf-tee-01',
  slug: 'le-fou-tee',
  name: 'Чёрная футболка',
  modelName: 'Футболка Le Fou',
  category: 'tees',
  price: 1800,
  color: 'Чёрный',
  colorHex: '#20201f',
  image: '/fixtures/black.webp',
};

function renderScene() {
  const onSelect = vi.fn();
  render(
    <>
      <input type="search" aria-label="Пошук у колекції" />
      <CollectionScene
        products={[knit, tee]}
        modelCount={2}
        onSelect={onSelect}
        onShowCards={vi.fn()}
      />
    </>,
  );
  const scene = within(screen.getByRole('region', { name: 'Товари на сцені' }));
  return {
    scene,
    onSelect,
    knitPin: scene.getByRole('button', { name: /^Показати Светр із кантом/ }),
    teePin: scene.getByRole('button', { name: 'Показати Футболка Le Fou · Чорний' }),
  };
}

function afterHoverDelay() {
  act(() => vi.advanceTimersByTime(1000));
}

beforeEach(() => {
  setLocale('uk');
  vi.useFakeTimers();
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

it('keeps the character hover preview open while the mouse moves to the card or its action has focus', () => {
  const { scene, knitPin } = renderScene();
  const character = knitPin.parentElement!;

  fireEvent.pointerOver(character, { pointerType: 'mouse' });
  const preview = scene.getByRole('group', { name: 'Светр із кантом' });
  expect(knitPin.getAttribute('aria-pressed')).toBe('false');

  fireEvent.pointerOut(character, { pointerType: 'mouse' });
  fireEvent.pointerOver(preview, { pointerType: 'mouse' });
  afterHoverDelay();
  expect(scene.getByRole('group', { name: 'Светр із кантом' })).toBe(preview);

  const details = within(preview).getByRole('button', { name: 'Деталі' });
  details.focus();
  fireEvent.pointerOut(preview, { pointerType: 'mouse' });
  afterHoverDelay();
  expect(scene.getByRole('group', { name: 'Светр із кантом' })).toBe(preview);

  knitPin.focus();
  afterHoverDelay();
  expect(scene.queryByRole('group', { name: 'Светр із кантом' })).toBeNull();
});

it('ignores touch hover and keeps a tapped pin selected until it is moved or tapped again', () => {
  const { scene, onSelect, knitPin, teePin } = renderScene();

  fireEvent.pointerOver(knitPin.parentElement!, { pointerType: 'touch' });
  expect(scene.queryByRole('group')).toBeNull();
  fireEvent.click(knitPin, { detail: 1 });
  expect(knitPin.getAttribute('aria-pressed')).toBe('true');

  fireEvent.pointerOut(knitPin.parentElement!, { pointerType: 'mouse' });
  fireEvent.pointerOver(teePin.parentElement!, { pointerType: 'mouse' });
  afterHoverDelay();
  expect(scene.getByRole('group', { name: 'Светр із кантом' })).toBeTruthy();

  fireEvent.click(teePin, { detail: 1 });
  expect(knitPin.getAttribute('aria-pressed')).toBe('false');
  expect(teePin.getAttribute('aria-pressed')).toBe('true');
  const preview = within(scene.getByRole('group', { name: 'Футболка Le Fou' }));
  expect(preview.getByText('Чорний')).toBeTruthy();
  expect(preview.getByText(/1\s800\s₴/)).toBeTruthy();
  expect(preview.getByAltText('').getAttribute('src')).toBe(tee.image);
  fireEvent.click(preview.getByRole('button', { name: 'Деталі' }));
  expect(onSelect).toHaveBeenCalledExactlyOnceWith(tee);

  fireEvent.click(teePin, { detail: 1 });
  expect(teePin.getAttribute('aria-pressed')).toBe('false');
  expect(scene.queryByRole('group')).toBeNull();
  expect(document.activeElement).toBe(teePin);
});

it('returns focus to the active marker when Escape closes the preview', () => {
  const { scene, knitPin } = renderScene();
  fireEvent.click(knitPin);
  const preview = within(scene.getByRole('group', { name: 'Светр із кантом' }));
  const close = preview.getByRole('button', { name: 'Закрити перегляд товару' });
  close.focus();
  fireEvent.keyDown(close, { key: 'Escape' });

  expect(scene.queryByRole('group')).toBeNull();
  expect(knitPin.getAttribute('aria-pressed')).toBe('false');
  expect(document.activeElement).toBe(knitPin);
});

it('leaves Escape to the search field while the selected pin stays open', () => {
  const { scene, knitPin } = renderScene();
  fireEvent.click(knitPin);
  const search = screen.getByRole('searchbox', { name: 'Пошук у колекції' });
  search.focus();

  expect(fireEvent.keyDown(search, { key: 'Escape' })).toBe(true);
  expect(scene.getByRole('group', { name: 'Светр із кантом' })).toBeTruthy();
  expect(knitPin.getAttribute('aria-pressed')).toBe('true');
  expect(document.activeElement).toBe(search);
});

it('mounts the portrait scene only at the mobile breakpoint and follows viewport changes', () => {
  let mobile = true;
  const media = new EventTarget();
  Object.defineProperty(media, 'matches', { get: () => mobile });
  vi.stubGlobal('matchMedia', (query: string) =>
    query === '(max-width: 767px)' ? media : { matches: false },
  );
  const onSelect = vi.fn();
  render(
    <CollectionScene
      products={[knit, tee]}
      modelCount={2}
      onSelect={onSelect}
      onShowCards={vi.fn()}
    />,
  );
  const scene = within(screen.getByRole('region', { name: 'Товари на сцені' }));
  expect(scene.queryByRole('button', { name: /^Показати/ })).toBeNull();
  fireEvent.click(scene.getByRole('button', { name: 'Деталі' }));
  expect(onSelect).toHaveBeenCalledExactlyOnceWith(knit);

  act(() => {
    mobile = false;
    media.dispatchEvent(new Event('change'));
  });
  const panorama = within(screen.getByRole('region', { name: 'Товари на сцені' }));
  expect(panorama.getByRole('button', { name: /^Показати Светр із кантом/ })).toBeTruthy();
  expect(panorama.queryByRole('button', { name: 'Деталі' })).toBeNull();
});
