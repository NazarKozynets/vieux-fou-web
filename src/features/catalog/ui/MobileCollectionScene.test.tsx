// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { Product } from '../../../entities/product/model/types';
import { setLocale } from '../../../shared/i18n/locale';
import { MobileCollectionScene } from './MobileCollectionScene';

const sweater: Product = {
  id: 'vf-knit-01',
  slug: 'maille-ligne',
  modelId: 'knit',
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
  ...sweater,
  id: 'vf-tee-01',
  slug: 'le-fou-tee',
  modelId: 'tee',
  modelName: 'Футболка Le Fou',
  name: 'Чёрная футболка',
  category: 'tees',
  price: 1800,
  color: 'Чёрный',
  colorHex: '#20201f',
  image: '/fixtures/black.webp',
};

function renderScene(products: readonly Product[] = [sweater, tee], modelCount = products.length) {
  const onSelect = vi.fn();
  const onShowCards = vi.fn();
  function scene(nextProducts: readonly Product[], nextModelCount: number) {
    return (
      <MobileCollectionScene
        products={nextProducts}
        modelCount={nextModelCount}
        onSelect={onSelect}
        onShowCards={onShowCards}
      />
    );
  }
  const { rerender, container } = render(scene(products, modelCount));
  return {
    container,
    onSelect,
    onShowCards,
    update: (nextProducts: readonly Product[], nextModelCount = nextProducts.length) =>
      rerender(scene(nextProducts, nextModelCount)),
  };
}

function swipeLeft(target: Element) {
  const touch = { pointerId: 1, pointerType: 'touch', isPrimary: true, clientY: 10 };
  fireEvent.pointerDown(target, { ...touch, clientX: 200 });
  fireEvent.pointerMove(target, { ...touch, clientX: 140 });
  fireEvent.pointerUp(target, { ...touch, clientX: 90 });
}

function loadPortrait(portrait: HTMLElement) {
  Object.defineProperties(portrait, {
    complete: { configurable: true, value: true },
    naturalWidth: { configurable: true, value: 768 },
  });
  fireEvent.load(portrait);
}

beforeEach(() => {
  setLocale('uk');
});

afterEach(() => {
  cleanup();
  localStorage.clear();
});

it('holds the current portrait and its details until the requested image is ready', () => {
  const { onSelect } = renderScene();
  const [ecruPortrait, blackPortrait] = screen.getAllByAltText('');
  expect(ecruPortrait.getAttribute('srcset')).toContain('/ecru-768.webp 768w');
  expect(blackPortrait.getAttribute('srcset')).toContain('/black-768.webp 768w');
  const sweaterButton = screen.getByRole('button', { name: 'Светр' });
  const teeButton = screen.getByRole('button', { name: 'Футболка' });
  const details = screen.getByRole('button', { name: 'Деталі', description: 'Светр із кантом' });

  fireEvent.click(teeButton);
  expect(sweaterButton.getAttribute('aria-pressed')).toBe('true');
  expect(screen.getByRole('heading', { name: 'Светр із кантом' })).toBeTruthy();
  expect(screen.getByText(/3\s900\s₴/)).toBeTruthy();
  fireEvent.click(details);
  expect(onSelect).toHaveBeenLastCalledWith(sweater);

  fireEvent.click(sweaterButton);
  loadPortrait(blackPortrait);
  expect(sweaterButton.getAttribute('aria-pressed')).toBe('true');

  fireEvent.click(teeButton);
  loadPortrait(blackPortrait);
  expect(teeButton.getAttribute('aria-pressed')).toBe('true');
  expect(screen.getAllByAltText('')).toEqual([ecruPortrait, blackPortrait]);
  expect(screen.getByText('Чорний')).toBeTruthy();
  expect(screen.getByText(/1\s800\s₴/)).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Деталі', description: 'Футболка Le Fou' }));
  expect(onSelect).toHaveBeenLastCalledWith(tee);
});

it('uses the same selection for touch swipes and buttons and stops at the end', () => {
  const { container, onSelect } = renderScene();
  const artwork = container.querySelector('.mobile-scene-art')!;
  const [ecruPortrait, blackPortrait] = screen.getAllByAltText('');
  const sweaterButton = screen.getByRole('button', { name: 'Светр' });
  const teeButton = screen.getByRole('button', { name: 'Футболка' });

  swipeLeft(artwork);
  loadPortrait(blackPortrait);
  expect(teeButton.getAttribute('aria-pressed')).toBe('true');
  swipeLeft(artwork);
  expect(teeButton.getAttribute('aria-pressed')).toBe('true');

  fireEvent.click(sweaterButton);
  loadPortrait(ecruPortrait);
  expect(sweaterButton.getAttribute('aria-pressed')).toBe('true');
  fireEvent.click(screen.getByRole('button', { name: 'Деталі' }));
  expect(onSelect).toHaveBeenCalledExactlyOnceWith(sweater);
});

it('retains the selected ID during catalog and locale updates and opens the latest product', () => {
  const { container, onSelect, update } = renderScene();
  fireEvent.click(screen.getByRole('button', { name: 'Футболка' }));
  loadPortrait(screen.getAllByAltText('')[1]);

  const updatedTee = { ...tee, price: 2100 };
  update([updatedTee, { ...sweater }]);
  act(() => setLocale('en'));
  expect(screen.getByRole('region', { name: 'Shop the scene' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'T-shirt', pressed: true })).toBeTruthy();
  expect(screen.getByText('Black')).toBeTruthy();
  expect(screen.getByText('2,100 ₴')).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Details', description: 'Le Fou T-shirt' }));
  expect(onSelect).toHaveBeenCalledExactlyOnceWith(updatedTee);

  update([sweater]);
  expect(screen.getByRole('heading', { name: 'Contrast-trim sweater' })).toBeTruthy();
  expect(screen.getAllByRole('button')).toHaveLength(1);
  expect(container.querySelector('.portrait-swipe-hint')).toBeNull();

  update([sweater, updatedTee]);
  expect(screen.getByRole('button', { name: 'Sweater', pressed: true })).toBeTruthy();
});

it('offers cards when an unstyled model is available or the filter leaves no portrait', () => {
  const alternateTee = { ...tee, id: 'vf-tee-variant' };
  const otherModel = { ...tee, id: 'vf-other-model', modelId: 'other' };
  const { onShowCards, update } = renderScene([sweater, tee, alternateTee], 2);
  const allCards = 'Усі товари в картках';
  expect(screen.queryByRole('button', { name: allCards })).toBeNull();

  update([sweater, tee, alternateTee, otherModel], 3);
  fireEvent.click(screen.getByRole('button', { name: allCards }));
  expect(onShowCards).toHaveBeenCalledTimes(1);

  update([otherModel]);
  expect(screen.getByRole('status').textContent).toContain('доступні у вигляді карток');
  expect(screen.queryByRole('button', { name: 'Деталі' })).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: allCards }));
  expect(onShowCards).toHaveBeenCalledTimes(2);
});

it('keeps the black portrait in the same slot through filters and restores focus from a removed control', () => {
  const { container, update } = renderScene();
  const teeButton = screen.getByRole('button', { name: 'Футболка' });
  teeButton.focus();
  fireEvent.click(teeButton);
  const blackPortrait = screen.getAllByAltText('')[1];
  loadPortrait(blackPortrait);
  const portraits = container.querySelector<HTMLElement>('.mobile-scene-portraits')!;
  const position = portraits.style.transform;

  update([tee]);
  expect(screen.getByRole('heading', { name: 'Футболка Le Fou' })).toBeTruthy();
  expect(portraits.style.transform).toBe(position);
  const details = screen.getByRole('button', { name: 'Деталі' });
  expect(document.activeElement).toBe(details);

  update([sweater, tee]);
  expect(screen.getAllByAltText('')[1]).toBe(blackPortrait);
  expect(portraits.style.transform).toBe(position);
  expect(document.activeElement).toBe(details);

  update([]);
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Усі товари в картках' }));
});

it('keeps the current photo and offers cards if both sources for the requested portrait fail', () => {
  const { onSelect } = renderScene();
  const [ecruPortrait, blackPortrait] = screen.getAllByAltText('');
  loadPortrait(ecruPortrait);
  fireEvent.click(screen.getByRole('button', { name: 'Футболка' }));

  fireEvent.error(blackPortrait);
  const fallbackPhoto = screen.getAllByAltText('')[1];
  expect(fallbackPhoto.getAttribute('src')).toBe(tee.image);
  expect(fallbackPhoto.hasAttribute('srcset')).toBe(false);
  fireEvent.error(fallbackPhoto);

  expect(screen.getAllByAltText('')).toEqual([ecruPortrait]);
  expect(screen.getByRole('button', { name: 'Усі товари в картках' })).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Деталі', description: 'Светр із кантом' }));
  expect(onSelect).toHaveBeenCalledExactlyOnceWith(sweater);
});

it('requests an updated catalog photo after a campaign portrait failure', () => {
  const { onSelect, update } = renderScene();
  const blackPortrait = screen.getAllByAltText('')[1];
  fireEvent.click(screen.getByRole('button', { name: 'Футболка' }));
  fireEvent.error(blackPortrait);
  const oldPhoto = screen.getAllByAltText('')[1];
  expect(oldPhoto.getAttribute('src')).toBe(tee.image);

  const updatedTee = { ...tee, image: '/fixtures/updated-black.webp' };
  update([sweater, updatedTee]);
  const newPhoto = screen.getAllByAltText('')[1];
  expect(newPhoto.getAttribute('src')).toBe(updatedTee.image);
  fireEvent.error(oldPhoto);
  loadPortrait(newPhoto);

  expect(screen.getByRole('button', { name: 'Футболка', pressed: true })).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Деталі', description: 'Футболка Le Fou' }));
  expect(onSelect).toHaveBeenCalledExactlyOnceWith(updatedTee);
});

it('drops a decoded result after the visitor cancels the switch', async () => {
  renderScene();
  const teeButton = screen.getByRole('button', { name: 'Футболка' });
  const sweaterButton = screen.getByRole('button', { name: 'Светр' });
  const blackPortrait = screen.getAllByAltText('')[1];
  let finishDecoding!: () => void;
  const decode = new Promise<void>((resolve) => {
    finishDecoding = resolve;
  });
  Object.defineProperty(blackPortrait, 'decode', { value: () => decode });

  fireEvent.click(teeButton);
  loadPortrait(blackPortrait);
  expect(sweaterButton.getAttribute('aria-pressed')).toBe('true');
  fireEvent.click(sweaterButton);
  await act(async () => finishDecoding());

  expect(sweaterButton.getAttribute('aria-pressed')).toBe('true');
  expect(teeButton.getAttribute('aria-pressed')).toBe('false');
});
