// @vitest-environment jsdom
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { saveCheckout } from './session';
import { useCheckout } from './useCheckout';
import type { CheckoutReceipt } from '../api/commerce';
const receipt: CheckoutReceipt = {
  id: 'saved',
  number: 'VF-TEST',
  subtotal: 1800,
  shipping: 150,
  total: 1950,
  currency: 'UAH',
  status: 'placed',
  paymentMethod: 'monobank',
  delivery: {
    country: 'UA',
    carrier: 'nova_poshta',
    cityId: 'kyiv',
    branchId: '1',
    cityName: 'Kyiv',
    branchName: 'Branch',
    address: 'Address',
  },
  items: [{ productId: 'tee', name: 'Tee', size: 'M', quantity: 1, unitPrice: 1800 }],
  createdAt: '2026-11-02T00:00:00.000Z',
};
afterEach(() => {
  cleanup();
  sessionStorage.clear();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
it('bounds automatic status polling, permits manual refresh, and cleans up timers', async () => {
  vi.useFakeTimers();
  saveCheckout('bd21ce65-519f-40a9-b377-af7cd43f03e8', receipt);
  let calls = 0;
  vi.stubGlobal('fetch', async () => {
    calls += 1;
    return Response.json({ provider: 'monobank', status: 'pending' });
  });
  const view = renderHook(() => useCheckout([], true, () => {}));
  await act(async () => {
    await vi.advanceTimersByTimeAsync(30000);
  });
  expect(calls).toBe(8);
  expect(view.result.current.payment?.status).toBe('pending');
  act(() => view.result.current.refreshPayment());
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0);
  });
  expect(calls).toBe(9);
  view.unmount();
  await act(async () => {
    await vi.advanceTimersByTimeAsync(30000);
  });
  expect(calls).toBe(9);
});
it('never interprets a return URL or stored receipt as paid without a server status', async () => {
  saveCheckout('bd21ce65-519f-40a9-b377-af7cd43f03e8', receipt);
  vi.stubGlobal('fetch', async () => {
    throw new Error('offline');
  });
  const view = renderHook(() => useCheckout([], true, () => {}));
  await act(async () => {});
  expect(view.result.current.receipt?.number).toBe('VF-TEST');
  expect(view.result.current.payment).toBeNull();
  expect(view.result.current.paymentError).toBe('checkout.statusError');
});

it('drops the failed same-invoice handoff when the server removes it', async () => {
  saveCheckout('bd21ce65-519f-40a9-b377-af7cd43f03e8', receipt);
  let calls = 0;
  vi.stubGlobal('fetch', async () => {
    calls += 1;
    return Response.json(
      calls === 1
        ? {
            provider: 'monobank',
            status: 'failed',
            checkout: { kind: 'redirect', url: 'https://pay.mbnk.biz/same-invoice' },
          }
        : { provider: 'monobank', status: calls === 2 ? 'failed' : 'expired' },
    );
  });
  const view = renderHook(() => useCheckout([], true, () => {}));
  await act(async () => {});
  expect(view.result.current.payment?.status).toBe('failed');
  expect(view.result.current.payment?.checkout?.url).toBe('https://pay.mbnk.biz/same-invoice');
  act(() => view.result.current.refreshPayment());
  await act(async () => {});
  expect(view.result.current.payment?.checkout).toBeUndefined();
  act(() => view.result.current.refreshPayment());
  await act(async () => {});
  expect(view.result.current.payment?.status).toBe('expired');
  expect(view.result.current.payment?.checkout).toBeUndefined();
  await act(async () => {
    await view.result.current.retryPayment();
  });
  expect(calls).toBe(3);
});

it.each([false, true])(
  'clears a matching bag on status recovery only if the receipt was waiting for a reservation (%s)',
  async (awaitingReservation) => {
    const id = 'bd21ce65-519f-40a9-b377-af7cd43f03e8';
    saveCheckout(id, receipt, awaitingReservation);
    vi.stubGlobal('fetch', async () => Response.json({ provider: 'monobank', status: 'paid' }));
    const complete = vi.fn();
    renderHook(() => useCheckout([{ productId: 'tee', size: 'M', quantity: 1 }], true, complete));
    await act(async () => {});
    expect(complete).toHaveBeenCalledTimes(awaitingReservation ? 1 : 0);
    expect(
      JSON.parse(sessionStorage.getItem('vf-checkout-session-v1')!).awaitingReservation,
    ).toBeUndefined();
  },
);
