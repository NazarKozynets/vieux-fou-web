import { api } from '../../../shared/api/http';
import type { CartItem, CreateOrder } from '../../../shared/api/types';
import { isDelivery, isMethod, type CheckoutOrder, type CheckoutReceipt } from './commerce';

function record(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function amount(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

export function confirmsSelection(
  value: unknown,
  requested: CartItem[],
  order?: CheckoutOrder,
): value is CheckoutReceipt {
  if (
    !record(value) ||
    typeof value.id !== 'string' ||
    !value.id ||
    typeof value.number !== 'string' ||
    !value.number ||
    value.currency !== 'UAH' ||
    (order ? value.status !== 'placed' : value.status !== 'demo' && value.status !== 'placed') ||
    !amount(value.subtotal) ||
    !amount(value.shipping) ||
    !amount(value.total) ||
    value.total !== value.subtotal + value.shipping ||
    !Array.isArray(value.items) ||
    !value.items.length ||
    typeof value.createdAt !== 'string' ||
    !Number.isFinite(Date.parse(value.createdAt))
  )
    return false;

  if (
    order &&
    (value.paymentMethod !== order.paymentMethod ||
      !isDelivery(value.delivery) ||
      value.delivery.country !== order.delivery.country ||
      value.delivery.carrier !== order.delivery.carrier ||
      value.delivery.cityId !== order.delivery.cityId ||
      value.delivery.branchId !== order.delivery.branchId)
  )
    return false;

  const expected = new Map<string, number>();
  for (const item of requested) {
    const key = JSON.stringify([item.productId, item.size]);
    expected.set(key, (expected.get(key) ?? 0) + item.quantity);
  }

  let subtotal = 0;
  const lines: unknown[] = value.items;
  for (const line of lines) {
    if (
      !record(line) ||
      typeof line.productId !== 'string' ||
      typeof line.size !== 'string' ||
      typeof line.name !== 'string' ||
      !amount(line.unitPrice) ||
      typeof line.quantity !== 'number' ||
      !Number.isInteger(line.quantity) ||
      line.quantity < 1 ||
      line.quantity > 10
    )
      return false;
    const key = JSON.stringify([line.productId, line.size]);
    if (expected.get(key) !== line.quantity) return false;
    expected.delete(key);
    subtotal += line.unitPrice * line.quantity;
  }
  return expected.size === 0 && Number.isSafeInteger(subtotal) && subtotal === value.subtotal;
}

export async function createOrder(order: CreateOrder | CheckoutOrder): Promise<CheckoutReceipt> {
  const receipt = await api<unknown>('/orders', {
    method: 'POST',
    body: JSON.stringify(order),
  });
  // A 2xx response alone cannot authorize clearing the bag. Prices remain server-owned.
  if (
    !confirmsSelection(
      receipt,
      order.items,
      'paymentMethod' in order ? (order as CheckoutOrder) : undefined,
    )
  ) {
    throw new Error('Магазин не подтвердил сохранение заказа. Попробуйте ещё раз.');
  }
  return receipt;
}

export function isPlacedReceipt(value: unknown): value is CheckoutReceipt {
  if (
    !record(value) ||
    value.status !== 'placed' ||
    !isMethod(value.paymentMethod) ||
    !isDelivery(value.delivery) ||
    !Array.isArray(value.items)
  )
    return false;
  const items: CartItem[] = [];
  for (const item of value.items) {
    if (
      !record(item) ||
      typeof item.productId !== 'string' ||
      typeof item.size !== 'string' ||
      typeof item.quantity !== 'number'
    )
      return false;
    items.push({
      productId: item.productId,
      size: item.size as CartItem['size'],
      quantity: item.quantity,
    });
  }
  return confirmsSelection(value, items);
}
export async function lookupOrder(
  requestId: string,
  signal: AbortSignal,
): Promise<CheckoutReceipt> {
  const receipt = await api<unknown>('/orders/receipt', {
    method: 'POST',
    body: JSON.stringify({ requestId }),
    signal,
  });
  if (!isPlacedReceipt(receipt)) throw new Error('checkout.recoveryError');
  return receipt;
}
