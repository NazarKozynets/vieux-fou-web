// @vitest-environment jsdom
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import type { OrderReceipt } from '../../../shared/api/types';
import { readOrderHistory, rememberOrder, useOrderHistory } from './order-history';

const key = 'vf-order-history-v1';
const receipt: OrderReceipt = {
  id: 'saved',
  number: 'VF-TEST',
  subtotal: 1800,
  shipping: 150,
  total: 1950,
  currency: 'UAH',
  status: 'placed',
  paymentMethod: 'cod',
  delivery: {
    country: 'UA',
    carrier: 'nova_poshta',
    cityId: 'kyiv',
    branchId: '1',
    cityName: 'Kyiv',
    branchName: 'Branch 1',
    address: 'Public branch address',
  },
  items: [{ productId: 'tee', name: 'Tee', size: 'M', quantity: 1, unitPrice: 1800 }],
  createdAt: '2026-11-02T00:00:00.000Z',
};

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  localStorage.clear();
  sessionStorage.clear();
});

it('projects only public receipt fields, including nested items and branch delivery', () => {
  const secret = 'PRIVATE-CONTACT-NONCE';
  rememberOrder({
    ...receipt,
    requestId: secret,
    customer: { name: secret, email: secret, phone: secret, address: secret },
    checkout: { signature: secret, token: secret },
    items: receipt.items.map((item) => ({ ...item, customer: { email: secret } })),
    delivery: { ...receipt.delivery!, phone: secret, customer: { address: secret } },
  } as OrderReceipt);
  const stored = localStorage.getItem(key)!;
  expect(stored).not.toContain(secret);
  expect(JSON.parse(stored)).toEqual({ version: 1, orders: [receipt] });
  expect(readOrderHistory()).toEqual([receipt]);
});

it('rejects malformed storage and invalid receipt metadata without throwing or writing', () => {
  const invalid = [
    '{',
    JSON.stringify({ version: 2, orders: [receipt] }),
    JSON.stringify({ version: 1, orders: {} }),
    JSON.stringify({ version: 1, orders: [{ ...receipt, total: 1 }] }),
    JSON.stringify({ version: 1, orders: [{ ...receipt, subtotal: 1, total: 151 }] }),
    JSON.stringify({ version: 1, orders: [{ ...receipt, createdAt: 'invalid' }] }),
    JSON.stringify({ version: 1, orders: [{ ...receipt, paymentMethod: 'paid' }] }),
    JSON.stringify({ version: 1, orders: [{ ...receipt, delivery: { country: 'UA' } }] }),
    JSON.stringify({
      version: 1,
      orders: [{ ...receipt, items: [{ ...receipt.items[0], name: {} }] }],
    }),
    JSON.stringify({
      version: 1,
      orders: [{ ...receipt, items: [{ ...receipt.items[0], size: 'XXL' }] }],
    }),
    JSON.stringify({ version: 1, orders: [{ ...receipt, items: [] }] }),
    ' '.repeat(1_000_001),
  ];
  for (const value of invalid) {
    localStorage.setItem(key, value);
    expect(readOrderHistory()).toEqual([]);
    expect(localStorage.getItem(key)).toBe(value);
  }
});

it('skips demo orders, upserts by ID, sorts newest first and retains at most 50', () => {
  rememberOrder({ ...receipt, status: 'demo' });
  expect(readOrderHistory()).toEqual([]);
  for (let index = 0; index < 55; index += 1) {
    rememberOrder({
      ...receipt,
      id: String(index),
      createdAt: new Date(Date.UTC(2026, 10, 1, index)).toISOString(),
    });
  }
  rememberOrder({ ...receipt, id: '54', number: 'UPDATED', createdAt: '2026-12-01T00:00:00Z' });
  const orders = readOrderHistory();
  expect(orders).toHaveLength(50);
  expect(orders[0]?.id).toBe('54');
  expect(orders[0]?.number).toBe('UPDATED');
  expect(orders.at(-1)?.id).toBe('5');
  localStorage.setItem(key, JSON.stringify({ version: 1, orders: [receipt, receipt] }));
  expect(readOrderHistory()).toHaveLength(1);
});

it('updates subscribers in this tab and other tabs without writing during render', () => {
  const setItem = vi.spyOn(Storage.prototype, 'setItem');
  const view = renderHook(() => useOrderHistory());
  expect(view.result.current).toEqual([]);
  expect(setItem).not.toHaveBeenCalled();
  act(() => rememberOrder(receipt));
  expect(view.result.current).toEqual([receipt]);
  const stable = view.result.current;
  view.rerender();
  expect(view.result.current).toBe(stable);
  act(() => {
    localStorage.removeItem(key);
    window.dispatchEvent(new StorageEvent('storage', { key }));
  });
  expect(view.result.current).toEqual([]);
  const removeListener = vi.spyOn(window, 'removeEventListener');
  view.unmount();
  expect(removeListener).toHaveBeenCalledWith('storage', expect.any(Function));
});

it('tolerates a blocked localStorage getter', () => {
  vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
    throw new Error('blocked');
  });
  expect(readOrderHistory()).toEqual([]);
  expect(() => rememberOrder(receipt)).not.toThrow();
  const view = renderHook(() => useOrderHistory());
  expect(view.result.current).toEqual([]);
});
