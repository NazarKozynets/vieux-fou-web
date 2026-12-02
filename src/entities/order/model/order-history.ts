import { useMemo, useSyncExternalStore } from 'react';
import type { OrderReceipt } from '../../../shared/api/types';
import { readStorage, writeStorage } from '../../../shared/lib/storage';

type PublicLine = Pick<
  OrderReceipt['items'][number],
  'productId' | 'name' | 'size' | 'quantity' | 'unitPrice'
>;
type PublicDelivery = Pick<
  NonNullable<OrderReceipt['delivery']>,
  'country' | 'carrier' | 'cityId' | 'branchId' | 'cityName' | 'branchName' | 'address' | 'postcode'
>;
export type OrderHistoryEntry = Pick<
  OrderReceipt,
  'id' | 'number' | 'subtotal' | 'shipping' | 'total' | 'currency' | 'createdAt' | 'paymentMethod'
> & {
  status: 'placed';
  items: PublicLine[];
  delivery?: PublicDelivery;
};

const key = 'vf-order-history-v1';
const changeEvent = 'vf-order-history-change';
const maxOrders = 50;
const maxPayload = 1_000_000;

function record(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}
function text(value: unknown, limit = 500): value is string {
  return typeof value === 'string' && value.trim().length > 0 && value.length <= limit;
}
function amount(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}
function publicDelivery(value: unknown): PublicDelivery | undefined {
  if (
    !record(value) ||
    value.country !== 'UA' ||
    (value.carrier !== 'nova_poshta' && value.carrier !== 'ukrposhta') ||
    !text(value.cityId, 200) ||
    !text(value.branchId, 200) ||
    !text(value.cityName) ||
    !text(value.branchName) ||
    !text(value.address, 1000) ||
    (value.postcode !== undefined && !text(value.postcode, 30))
  )
    return undefined;
  return {
    country: value.country,
    carrier: value.carrier,
    cityId: value.cityId,
    branchId: value.branchId,
    cityName: value.cityName,
    branchName: value.branchName,
    address: value.address,
    ...(value.postcode === undefined ? {} : { postcode: value.postcode }),
  };
}

// Reconstruct every level from scalars: caller/storage extras must never reach persistence.
function publicReceipt(value: unknown): OrderHistoryEntry | null {
  if (
    !record(value) ||
    !text(value.id, 200) ||
    !text(value.number, 100) ||
    value.status !== 'placed' ||
    value.currency !== 'UAH' ||
    !amount(value.subtotal) ||
    !amount(value.shipping) ||
    !amount(value.total) ||
    value.total !== value.subtotal + value.shipping ||
    !text(value.createdAt, 100) ||
    !Number.isFinite(Date.parse(value.createdAt)) ||
    !Array.isArray(value.items) ||
    value.items.length === 0 ||
    value.items.length > 100 ||
    (value.paymentMethod !== undefined &&
      value.paymentMethod !== 'monobank' &&
      value.paymentMethod !== 'liqpay' &&
      value.paymentMethod !== 'cod')
  )
    return null;
  const delivery = value.delivery === undefined ? undefined : publicDelivery(value.delivery);
  if (value.delivery !== undefined && !delivery) return null;
  const items: PublicLine[] = [];
  let subtotal = 0;
  for (const line of value.items) {
    if (
      !record(line) ||
      !text(line.productId, 200) ||
      !text(line.name) ||
      (line.size !== 'XS' &&
        line.size !== 'S' &&
        line.size !== 'M' &&
        line.size !== 'L' &&
        line.size !== 'XL') ||
      !amount(line.quantity) ||
      line.quantity < 1 ||
      line.quantity > 10 ||
      !amount(line.unitPrice)
    )
      return null;
    subtotal += line.quantity * line.unitPrice;
    items.push({
      productId: line.productId,
      name: line.name,
      size: line.size,
      quantity: line.quantity,
      unitPrice: line.unitPrice,
    });
  }
  if (!Number.isSafeInteger(subtotal) || subtotal !== value.subtotal) return null;
  return {
    id: value.id,
    number: value.number,
    subtotal: value.subtotal,
    shipping: value.shipping,
    total: value.total,
    currency: value.currency,
    status: value.status,
    items,
    createdAt: value.createdAt,
    ...(value.paymentMethod === undefined ? {} : { paymentMethod: value.paymentMethod }),
    ...(delivery === undefined ? {} : { delivery }),
  };
}

function recentOrders(orders: OrderHistoryEntry[]): OrderHistoryEntry[] {
  const ids = new Set<string>();
  return orders
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
    .filter((order) => {
      if (ids.has(order.id)) return false;
      ids.add(order.id);
      return true;
    })
    .slice(0, maxOrders);
}
function parseHistory(raw: string | null): OrderHistoryEntry[] {
  if (!raw || raw.length > maxPayload) return [];
  try {
    const value: unknown = JSON.parse(raw);
    if (!record(value) || value.version !== 1 || !Array.isArray(value.orders)) return [];
    return recentOrders(
      value.orders.map(publicReceipt).filter((order): order is OrderHistoryEntry => order !== null),
    );
  } catch {
    return [];
  }
}

export function readOrderHistory(): OrderHistoryEntry[] {
  return parseHistory(readStorage(key));
}

export function rememberOrder(receipt: OrderReceipt): void {
  try {
    const order = publicReceipt(receipt);
    if (!order) return;
    const orders = recentOrders([order, ...readOrderHistory().filter(({ id }) => id !== order.id)]);
    let next = JSON.stringify({ version: 1, orders });
    while (next.length > maxPayload && orders.length > 0) {
      orders.pop();
      next = JSON.stringify({ version: 1, orders });
    }
    if (next === readStorage(key)) return;
    writeStorage(key, next);
    if (typeof window !== 'undefined') window.dispatchEvent(new Event(changeEvent));
  } catch {
    /* A browser history write must never interrupt order confirmation. */
  }
}

function subscribe(onChange: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const onStorage = (event: StorageEvent) => {
    if (event.key === key || event.key === null) onChange();
  };
  window.addEventListener(changeEvent, onChange);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(changeEvent, onChange);
    window.removeEventListener('storage', onStorage);
  };
}
const snapshot = () => readStorage(key);
const serverSnapshot = () => null;

export function useOrderHistory(): readonly OrderHistoryEntry[] {
  const raw = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  return useMemo(() => parseHistory(raw), [raw]);
}
