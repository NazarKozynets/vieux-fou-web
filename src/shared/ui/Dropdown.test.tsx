// @vitest-environment jsdom
import { useState } from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import { Dropdown } from './Dropdown';

afterEach(cleanup);
const choices = [
  { value: 'featured', label: 'Featured' },
  { value: 'price', label: 'Price' },
  { value: 'disabled', label: 'Unavailable', disabled: true },
];

it('selects with keyboard, skips disabled choices and restores trigger focus', async () => {
  const user = userEvent.setup();
  function Picker() {
    const [value, setValue] = useState('featured');
    return <Dropdown label="Sort" value={value} options={choices} onChange={setValue} />;
  }
  render(<Picker />);
  const trigger = screen.getByRole('button', { name: /^Sort(?: |$)/ });
  trigger.focus();
  await user.keyboard('{ArrowDown}{End}');
  expect(document.activeElement).toBe(screen.getByRole('menuitemradio', { name: 'Price' }));
  await user.keyboard('{Enter}');
  expect(trigger.textContent).toContain('Price');
  expect(document.activeElement).toBe(trigger);
  expect(screen.queryByRole('menu')).toBeNull();
  await user.click(trigger);
  expect(screen.getByRole('menuitemradio', { name: 'Price' }).getAttribute('aria-checked')).toBe(
    'true',
  );
  await user.keyboard('{Escape}');
  expect(document.activeElement).toBe(trigger);
});

it('dismisses outside without taking focus away and supports letter navigation', async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  render(
    <>
      <Dropdown label="Sort" value="featured" options={choices} onChange={onChange} />
      <button>Outside</button>
    </>,
  );
  const trigger = screen.getByRole('button', { name: /^Sort(?: |$)/ });
  await user.click(trigger);
  await user.keyboard('p');
  expect(document.activeElement).toBe(screen.getByRole('menuitemradio', { name: 'Price' }));
  await user.click(screen.getByRole('button', { name: 'Outside' }));
  expect(screen.queryByRole('menu')).toBeNull();
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Outside' }));
  expect(onChange).not.toHaveBeenCalled();
});

it('does not open a disabled or empty choice control', async () => {
  const user = userEvent.setup();
  render(
    <>
      <Dropdown
        label="Unavailable"
        value="featured"
        options={choices}
        onChange={() => {}}
        disabled
      />
      <Dropdown label="Empty" value="" options={[]} onChange={() => {}} />
    </>,
  );
  await user.click(screen.getByRole('button', { name: /^Unavailable(?: |$)/ }));
  await user.click(screen.getByRole('button', { name: 'Empty' }));
  expect(screen.queryByRole('menu')).toBeNull();
});

it('announces the purpose together with the selected visible value', () => {
  render(<Dropdown label="Sort" value="price" options={choices} onChange={() => {}} />);
  expect(screen.getByRole('button', { name: 'Sort Price' })).toBeTruthy();
});

it('does not reopen when a disabled fallback becomes available again', async () => {
  const user = userEvent.setup();
  const view = render(
    <Dropdown label="Sort" value="featured" options={choices} onChange={() => {}} />,
  );
  await user.click(screen.getByRole('button', { name: /^Sort(?: |$)/ }));
  view.rerender(
    <Dropdown label="Sort" value="featured" options={choices} onChange={() => {}} disabled />,
  );
  view.rerender(<Dropdown label="Sort" value="featured" options={choices} onChange={() => {}} />);
  expect(screen.queryByRole('menu')).toBeNull();
});
