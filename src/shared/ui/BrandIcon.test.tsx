// @vitest-environment jsdom
import { afterEach, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { BrandIcon } from './BrandIcon';
afterEach(cleanup);
it('keeps the action name on its button and the decorative icon outside the accessibility tree', () => {
  render(
    <button aria-label="Wishlist">
      <BrandIcon name="heart" />
    </button>,
  );
  const button = screen.getByRole('button', { name: 'Wishlist' });
  expect(button.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
  expect(button.querySelector('svg')?.getAttribute('focusable')).toBe('false');
  expect(screen.queryByRole('img')).toBeNull();
});
