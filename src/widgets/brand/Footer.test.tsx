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

it('pairs only the original monogram and copyright', () => {
  render(<Footer onInfo={() => {}} onPrivacy={() => {}} motionEnabled onMotionChange={() => {}} />);
  const footer = screen.getByRole('contentinfo');
  const monogram = within(footer).getByRole('img', { name: 'Vieux Fou monogram' });
  const copyright = within(footer).getByText('© 2026');
  expect(monogram.className).toBe('brand-monogram');
  expect(monogram.parentElement).toBe(copyright.parentElement);
  expect(within(footer).queryByRole('img', { name: 'VIEUX FOU' })).toBeNull();
});

it('keeps every information action and the controlled background-motion switch', () => {
  const info = vi.fn();
  const motion = vi.fn();
  const privacy = vi.fn((event: React.MouseEvent<HTMLAnchorElement>) => event.preventDefault());
  const { rerender } = render(
    <Footer onInfo={info} onPrivacy={privacy} motionEnabled onMotionChange={motion} />,
  );
  const navigation = screen.getByRole('navigation', { name: 'Shop information' });
  for (const button of within(navigation).getAllByRole('button')) fireEvent.click(button);
  expect(info.mock.calls).toEqual([['story'], ['delivery'], ['contact']]);
  const privacyLink = within(navigation).getByRole('link', { name: 'Privacy' });
  expect(privacyLink.getAttribute('href')).toBe('/privacy');
  fireEvent.click(privacyLink);
  expect(privacy).toHaveBeenCalledOnce();
  const toggle = screen.getByRole('switch', { name: 'Background animation' });
  expect(toggle.getAttribute('aria-checked')).toBe('true');
  fireEvent.click(toggle);
  expect(motion).toHaveBeenLastCalledWith(false);
  rerender(
    <Footer onInfo={info} onPrivacy={privacy} motionEnabled={false} onMotionChange={motion} />,
  );
  expect(toggle.getAttribute('aria-checked')).toBe('false');
  fireEvent.click(toggle);
  expect(motion).toHaveBeenLastCalledWith(true);
});
