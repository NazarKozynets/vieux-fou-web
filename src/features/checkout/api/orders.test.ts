import { afterEach, expect, it, vi } from 'vitest';
import type { CreateOrder, OrderReceipt } from '../../../shared/api/types';
import { createOrder } from './orders';

const order: CreateOrder = {
  requestId: 'bd21ce65-519f-40a9-b377-af7cd43f03e8',
  customer: {
    name: 'Test Buyer',
    email: 'test@example.com',
    phone: '+380501234567',
    city: 'Kyiv',
    address: 'Test Street 10',
  },
  items: [{ productId: 'tee', size: 'M', quantity: 2 }],
};
const receipt: OrderReceipt = {
  id: 'bd21ce65-519f-40a9-b377-af7cd43f03e8',
  number: 'VF-TEST',
  subtotal: 3600,
  shipping: 150,
  total: 3750,
  currency: 'UAH',
  status: 'demo',
  items: [{ productId: 'tee', name: 'Tee', size: 'M', quantity: 2, unitPrice: 1800 }],
  createdAt: '2026-11-02T00:00:00.000Z',
};

afterEach(() => vi.unstubAllGlobals());

it.each([
  { ...receipt, items: [] },
  { ...receipt, items: [{ ...receipt.items[0], productId: 'other' }] },
  { ...receipt, items: [{ ...receipt.items[0], quantity: 1 }] },
  { ...receipt, items: [{ ...receipt.items[0], unitPrice: -1 }] },
  { ...receipt, items: [null] },
  { ...receipt, subtotal: 1, total: 151 },
  { ...receipt, createdAt: 'not a date' },
])('rejects an HTTP success that does not confirm the submitted selection: %j', async (body) => {
  vi.stubGlobal('fetch', async () => Response.json(body));
  await expect(createOrder(order)).rejects.toThrow('Магазин не подтвердил сохранение заказа');
});

it('accepts authoritative server prices and merged duplicate requested variants', async () => {
  vi.stubGlobal('fetch', async () => Response.json(receipt));
  expect(
    await createOrder({
      ...order,
      items: [
        { productId: 'tee', size: 'M', quantity: 1 },
        { productId: 'tee', size: 'M', quantity: 1 },
      ],
    }),
  ).toEqual(receipt);
});
