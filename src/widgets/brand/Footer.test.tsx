// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { setLocale } from '../../shared/i18n/locale';
import { Footer } from './Brand';

beforeEach(() => setLocale('en'));
afterEach(() => {
  cleanup();
  setLocale('uk');
});

it('pairs the original monogram and outlined wordmark with a separate current copyright year', () => {
  render(<Footer onInfo={() => {}} motionEnabled onMotionChange={() => {}} />);
  const footer = screen.getByRole('contentinfo');
  expect(within(footer).getByRole('img', { name: 'Vieux Fou monogram' }).className).toBe(
    'brand-monogram',
  );
  expect(
    within(footer).getByRole('img', { name: 'VIEUX FOU' }).classList.contains('brand-wordmark'),
  ).toBe(true);
  expect(within(footer).getByText(`© ${new Date().getFullYear()}`).className).toBe(
    'footer-copyright',
  );
});

it('keeps every information action and the controlled background-motion switch', () => {
  const info = vi.fn();
  const motion = vi.fn();
  const { rerender } = render(<Footer onInfo={info} motionEnabled onMotionChange={motion} />);
  const navigation = screen.getByRole('navigation', { name: 'Shop information' });
  for (const button of within(navigation).getAllByRole('button')) fireEvent.click(button);
  expect(info.mock.calls).toEqual([['story'], ['delivery'], ['contact'], ['privacy']]);
  const toggle = screen.getByRole('switch', { name: 'Background animation' });
  expect(toggle.getAttribute('aria-checked')).toBe('true');
  fireEvent.click(toggle);
  expect(motion).toHaveBeenLastCalledWith(false);
  rerender(<Footer onInfo={info} motionEnabled={false} onMotionChange={motion} />);
  expect(toggle.getAttribute('aria-checked')).toBe('false');
  fireEvent.click(toggle);
  expect(motion).toHaveBeenLastCalledWith(true);
});
