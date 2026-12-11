// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it } from 'vitest';
import { LanguageSwitch } from './LanguageSwitch';
import { setLocale } from './locale';

afterEach(() => {
  cleanup();
  setLocale('uk');
});
it('supports keyboard selection, focus restoration and outside dismissal', async () => {
  setLocale('uk');
  const user = userEvent.setup();
  render(
    <>
      <LanguageSwitch compact />
      <button>Outside</button>
    </>,
  );
  const trigger = screen.getByRole('button', { name: /^Мова сайту(?: |$)/ });
  trigger.focus();
  await user.keyboard('{ArrowDown}');
  expect(screen.getByRole('menuitemradio', { name: 'UK' })).toBe(document.activeElement);
  await user.keyboard('{End}{Enter}');
  expect(document.documentElement.lang).toBe('en');
  expect(document.title).toBe('VIEUX FOU');
  expect(localStorage.getItem('vf-locale-v1')).toBe('en');
  expect(document.activeElement).toBe(trigger);
  expect(screen.queryByRole('menu')).toBeNull();
  await user.click(trigger);
  await user.keyboard('{Home}{Escape}');
  expect(document.activeElement).toBe(trigger);
  await user.click(trigger);
  await user.click(screen.getByText('Outside'));
  expect(screen.queryByRole('menu')).toBeNull();
});
