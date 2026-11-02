// @vitest-environment jsdom
import { useState } from 'react';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Modal } from './Modal';

beforeEach(() => {
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
    this.querySelector('button')?.focus();
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
});
afterEach(cleanup);

function ProductPreview() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)}>Відкрити товар</button>
      {open ? (
        <Modal title="Товар" onClose={() => setOpen(false)}>
          <p>Описание товара</p>
        </Modal>
      ) : null}
    </>
  );
}

it.each(['Escape', 'close button'])(
  'returns focus to the opener after %s dismisses the dialog',
  async (method) => {
    const user = userEvent.setup();
    render(<ProductPreview />);
    const opener = screen.getByRole('button', { name: 'Відкрити товар' });
    await user.click(opener);
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Закрити вікно' }));
    if (method === 'Escape') {
      fireEvent(screen.getByRole('dialog'), new Event('cancel', { cancelable: true }));
    } else {
      await user.click(screen.getByRole('button', { name: 'Закрити вікно' }));
    }
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(opener);
  },
);
