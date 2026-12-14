// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { setLocale } from '../../../shared/i18n/locale';
import { Newsletter } from './Newsletter';

beforeEach(() => setLocale('en'));
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  setLocale('uk');
});

it('requires native consent and keeps the privacy action independent from the checkbox', async () => {
  const user = userEvent.setup();
  const privacy = vi.fn((event: React.MouseEvent<HTMLAnchorElement>) => event.preventDefault());
  const request = vi.fn(async () => Response.json({ subscribed: true }));
  vi.stubGlobal('fetch', request);
  const { container } = render(<Newsletter onPrivacy={privacy} />);
  const email = screen.getByRole('textbox', { name: 'Your email' });
  const consent = screen.getByRole('checkbox', {
    name: 'I voluntarily agree to have my email address saved in the Vieux Fou list for product updates.',
  }) as HTMLInputElement;
  const subscribe = screen.getByRole('button', { name: 'Subscribe' }) as HTMLButtonElement;
  expect(subscribe.disabled).toBe(true);
  await user.type(email, 'reader@example.test');
  await user.click(subscribe);
  fireEvent.submit(container.querySelector('form')!);
  expect(consent.required).toBe(true);
  expect(consent.checkValidity()).toBe(false);
  expect(request).not.toHaveBeenCalled();
  const details = screen.getByRole('link', { name: 'Details' });
  expect(details.getAttribute('href')).toBe('/privacy');
  await user.click(details);
  expect(privacy).toHaveBeenCalledOnce();
  expect(consent.checked).toBe(false);
  expect(consent.parentElement?.querySelector('.newsletter-checkmark')).toBeNull();
  consent.focus();
  await user.keyboard(' ');
  expect(consent.checked).toBe(true);
  expect(subscribe.disabled).toBe(false);
  expect(
    consent.parentElement?.querySelector('.newsletter-checkmark')?.getAttribute('aria-hidden'),
  ).toBe('true');
  await user.keyboard(' ');
  expect(consent.checked).toBe(false);
  expect(subscribe.disabled).toBe(true);
  expect(consent.parentElement?.querySelector('.newsletter-checkmark')).toBeNull();
  expect(email.getAttribute('aria-describedby')).toBe('newsletter-description');
});

it('rejects invalid email even after the user confirms consent', async () => {
  const request = vi.fn(async () => Response.json({ subscribed: true }));
  vi.stubGlobal('fetch', request);
  const { container } = render(<Newsletter onPrivacy={() => {}} />);
  const user = userEvent.setup();
  const email = screen.getByRole('textbox', { name: 'Your email' }) as HTMLInputElement;
  await user.type(email, 'reader');
  await user.click(screen.getByRole('checkbox'));
  await user.click(screen.getByRole('button', { name: 'Subscribe' }));
  fireEvent.submit(container.querySelector('form')!);
  expect(email.validity.typeMismatch).toBe(true);
  expect(request).not.toHaveBeenCalled();
});

it('locks the form during one real transport request and reports email storage honestly', async () => {
  let finish!: (response: Response) => void;
  const request = vi.fn(
    () =>
      new Promise<Response>((resolve) => {
        finish = resolve;
      }),
  );
  vi.stubGlobal('fetch', request);
  const user = userEvent.setup();
  const { container } = render(<Newsletter onPrivacy={() => {}} />);
  const email = screen.getByRole('textbox', { name: 'Your email' }) as HTMLInputElement;
  const consent = screen.getByRole('checkbox') as HTMLInputElement;
  await user.type(email, 'reader@example.test');
  await user.click(consent);
  await user.click(screen.getByRole('button', { name: 'Subscribe' }));
  expect(email.disabled).toBe(true);
  expect(consent.disabled).toBe(true);
  expect(container.querySelector('form')?.getAttribute('aria-busy')).toBe('true');
  expect(screen.getByRole('button', { name: 'Saving…' }).hasAttribute('disabled')).toBe(true);
  fireEvent.submit(container.querySelector('form')!);
  expect(request).toHaveBeenCalledOnce();
  expect(request.mock.calls[0]).toEqual([
    expect.stringMatching(/\/newsletter$/),
    expect.objectContaining({
      method: 'POST',
      body: JSON.stringify({ email: 'reader@example.test', consent: true }),
    }),
  ]);
  await act(async () => finish(Response.json({ subscribed: true })));
  expect(screen.getByRole('status').textContent).toContain('Email saved');
  expect(screen.getByText(/Email delivery is not connected yet/)).toBeTruthy();
  expect(screen.queryByRole('textbox')).toBeNull();
});

it('retains entered email and consent on localized failure and allows a retry', async () => {
  let attempts = 0;
  vi.stubGlobal('fetch', async () => {
    attempts += 1;
    return attempts === 1
      ? Response.json({ message: 'unknown private server detail' }, { status: 503 })
      : Response.json({ subscribed: true });
  });
  const user = userEvent.setup();
  render(<Newsletter onPrivacy={() => {}} />);
  const email = screen.getByRole('textbox', { name: 'Your email' }) as HTMLInputElement;
  const consent = screen.getByRole('checkbox') as HTMLInputElement;
  await user.type(email, 'reader@example.test');
  await user.click(consent);
  await user.click(screen.getByRole('button', { name: 'Subscribe' }));
  expect((await screen.findByRole('alert')).textContent).toBe(
    'The request could not be completed. Please try again.',
  );
  expect(email.value).toBe('reader@example.test');
  expect(consent.checked).toBe(true);
  expect(email.disabled).toBe(false);
  expect(email.getAttribute('aria-describedby')).toBe('newsletter-description newsletter-error');
  await user.click(screen.getByRole('button', { name: 'Subscribe' }));
  await waitFor(() => expect(screen.getByRole('status').textContent).toContain('Email saved'));
});

it('preserves form values when changing the locale', async () => {
  const user = userEvent.setup();
  render(<Newsletter onPrivacy={() => {}} />);
  await user.type(screen.getByRole('textbox', { name: 'Your email' }), 'reader@example.test');
  await user.click(screen.getByRole('checkbox'));
  act(() => setLocale('uk'));
  expect((screen.getByRole('textbox', { name: 'Ваш email' }) as HTMLInputElement).value).toBe(
    'reader@example.test',
  );
  expect((screen.getByRole('checkbox') as HTMLInputElement).checked).toBe(true);
});
