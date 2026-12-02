import { afterEach, expect, it, vi } from 'vitest';
import type { CreateOrder, OrderReceipt } from '../../../shared/api/types';
import { createOrder, lookupOrder } from './orders';
import type { CheckoutOrder } from './commerce';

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

const realOrder: CheckoutOrder = {
  ...order,
  paymentMethod: 'cod',
  delivery: { country: 'UA', carrier: 'nova_poshta', cityId: 'kyiv', branchId: '1' },
};
const placedReceipt = {
  ...receipt,
  status: 'placed',
  paymentMethod: 'cod',
  delivery: {
    ...realOrder.delivery,
    cityName: 'Kyiv',
    branchName: 'Branch 1',
    address: 'Address 1',
  },
};
it.each([
  { ...placedReceipt, status: 'demo' },
  { ...placedReceipt, paymentMethod: 'monobank' },
  { ...placedReceipt, delivery: undefined },
  { ...placedReceipt, delivery: { ...placedReceipt.delivery, carrier: 'ukrposhta' } },
  { ...placedReceipt, delivery: { ...placedReceipt.delivery, cityId: 'other' } },
  { ...placedReceipt, delivery: { ...placedReceipt.delivery, branchId: 'other' } },
])('rejects a real receipt that does not confirm delivery and payment: %j', async (body) => {
  vi.stubGlobal('fetch', async () => Response.json(body));
  await expect(createOrder(realOrder)).rejects.toThrow('Магазин не подтвердил сохранение заказа');
});
it('accepts the placed receipt only when chosen delivery and payment are confirmed', async () => {
  vi.stubGlobal('fetch', async () => Response.json(placedReceipt));
  expect(await createOrder(realOrder)).toEqual(placedReceipt);
});

it.each([
  { ...placedReceipt, status: 'demo' },
  { ...placedReceipt, paymentMethod: undefined },
  { ...placedReceipt, delivery: undefined },
  { ...placedReceipt, total: 1 },
])('rejects an invalid receipt recovery response: %j', async (body) => {
  vi.stubGlobal('fetch', async () => Response.json(body));
  await expect(lookupOrder(realOrder.requestId, new AbortController().signal)).rejects.toThrow(
    'checkout.recoveryError',
  );
});
