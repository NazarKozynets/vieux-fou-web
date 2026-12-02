// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { OrderSuccess } from './OrderSuccess';
import type { CheckoutReceipt } from '../api/commerce';
const receipt: CheckoutReceipt = {
  id: 'saved',
  number: 'VF-TEST',
  subtotal: 1800,
  shipping: 150,
  total: 1950,
  currency: 'UAH',
  status: 'placed',
  paymentMethod: 'liqpay',
  items: [{ productId: 'tee', name: 'Tee', size: 'M', quantity: 1, unitPrice: 1800 }],
  createdAt: '2026-11-02T00:00:00.000Z',
};
afterEach(cleanup);
it('hands LiqPay off through a hosted POST form using signed bank fields only', () => {
  const { container } = render(
    <OrderSuccess
      receipt={receipt}
      payment={{
        provider: 'liqpay',
        status: 'pending',
        checkout: {
          kind: 'form',
          url: 'https://www.liqpay.ua/api/3/checkout',
          fields: { data: 'signed-bank-data', signature: 'bank-signature' },
        },
      }}
      paymentPending={false}
      paymentError=""
      onRetryPayment={() => {}}
      onRefreshPayment={() => {}}
      onClose={() => {}}
    />,
  );
  const form = screen.getByRole('button', { name: 'ПЕРЕЙТИ ДО БАНКУ' }).closest('form')!;
  expect(form.method).toBe('post');
  expect(form.action).toBe('https://www.liqpay.ua/api/3/checkout');
  expect(
    [...form.querySelectorAll('input')].map((input) => [input.type, input.name, input.value]),
  ).toEqual([
    ['hidden', 'data', 'signed-bank-data'],
    ['hidden', 'signature', 'bank-signature'],
  ]);
  expect(container.querySelector('[autocomplete="cc-number"]')).toBeNull();
  expect(screen.queryByText('Оплату підтверджено банком')).toBeNull();
});

it('shows the supplied failed invoice handoff without a retry-session loop', () => {
  const retry = vi.fn();
  render(
    <OrderSuccess
      receipt={receipt}
      payment={{
        provider: 'monobank',
        status: 'failed',
        checkout: { kind: 'redirect', url: 'https://pay.mbnk.biz/same-invoice' },
      }}
      paymentPending={false}
      paymentError="checkout.statusError"
      onRetryPayment={retry}
      onRefreshPayment={() => {}}
      onClose={() => {}}
    />,
  );
  expect(screen.getByRole('link', { name: 'ПЕРЕЙТИ ДО БАНКУ' }).getAttribute('href')).toBe(
    'https://pay.mbnk.biz/same-invoice',
  );
  expect(screen.queryByRole('button', { name: 'ПОВТОРИТИ ОПЛАТУ' })).toBeNull();
  expect(retry).not.toHaveBeenCalled();
});
it.each(['expired', 'reversed', 'reconciliation_required'] as const)(
  'prevents invoice retry or handoff for %s even after status errors',
  (status) => {
    render(
      <OrderSuccess
        receipt={receipt}
        payment={{
          provider: 'monobank',
          status,
          checkout: { kind: 'redirect', url: 'https://pay.mbnk.biz/stale' },
        }}
        paymentPending={false}
        paymentError="checkout.statusError"
        onRetryPayment={() => {}}
        onRefreshPayment={() => {}}
        onClose={() => {}}
      />,
    );
    expect(screen.queryByRole('button', { name: 'ПОВТОРИТИ ОПЛАТУ' })).toBeNull();
    expect(screen.queryByRole('link', { name: 'ПЕРЕЙТИ ДО БАНКУ' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Оновити стан оплати' })).toBeTruthy();
    if (status === 'expired')
      expect(screen.getByText(/Новий рахунок автоматично не створюється/)).toBeTruthy();
  },
);
