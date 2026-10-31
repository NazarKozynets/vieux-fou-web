// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HeaderSearch } from './HeaderSearch';

afterEach(cleanup);

it('closes when Tab leaves the search controls without stealing focus from the next control', async () => {
  const user = userEvent.setup();
  render(
    <>
      <HeaderSearch query="" onQuery={vi.fn()} onSearch={vi.fn()} />
      <button>Следующий элемент</button>
    </>,
  );
  await user.click(screen.getByRole('button', { name: 'Поиск товаров' }));
  expect(document.activeElement).toBe(screen.getByRole('searchbox'));
  await user.tab();
  await user.tab();
  await user.tab();
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Следующий элемент' }));
  expect(screen.queryByRole('searchbox')).toBeNull();
});
