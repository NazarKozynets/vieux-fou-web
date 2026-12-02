// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import type { OrderReceipt } from '../../../shared/api/types';
import { readOrderHistory } from '../../../entities/order/model/order-history';
import { saveCheckout } from './session';

const receipt: OrderReceipt = {
  id: 'saved',
  number: 'VF-TEST',
  subtotal: 1800,
  shipping: 150,
  total: 1950,
  currency: 'UAH',
  status: 'placed',
  items: [{ productId: 'tee', name: 'Tee', size: 'M', quantity: 1, unitPrice: 1800 }],
  createdAt: '2026-11-02T00:00:00.000Z',
};

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
  sessionStorage.clear();
});

it('keeps checkout usable when local history is blocked and never leaks its request capability', () => {
  const original = Storage.prototype.setItem;
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (this: Storage, name, value) {
    if (this === localStorage) throw new Error('blocked');
    original.call(this, name, value);
  });
  expect(saveCheckout('bd21ce65-519f-40a9-b377-af7cd43f03e8', receipt)).toBe(true);
  vi.restoreAllMocks();
  saveCheckout('bd21ce65-519f-40a9-b377-af7cd43f03e8', receipt);
  expect(localStorage.getItem('vf-order-history-v1')).not.toContain(
    'bd21ce65-519f-40a9-b377-af7cd43f03e8',
  );
});

it('remembers the public saved order even when session storage fails', () => {
  const original = Storage.prototype.setItem;
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (this: Storage, name, value) {
    if (this === sessionStorage) throw new Error('blocked');
    original.call(this, name, value);
  });
  expect(saveCheckout('bd21ce65-519f-40a9-b377-af7cd43f03e8', receipt)).toBe(false);
  expect(readOrderHistory()).toEqual([receipt]);
});
