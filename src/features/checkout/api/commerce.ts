import { api } from '../../../shared/api/http';
import type { CreateOrder, OrderReceipt } from '../../../shared/api/types';

export type Carrier = 'nova_poshta' | 'ukrposhta';
export type PaymentMethod = 'monobank' | 'liqpay' | 'cod';
export interface City {
  id: string;
  name: string;
  region: string;
}
export interface Branch {
  id: string;
  name: string;
  address: string;
  postcode?: string;
  kind: 'branch' | 'locker';
}
export interface Delivery {
  country: 'UA';
  carrier: Carrier;
  cityId: string;
  branchId: string;
}
export interface DeliverySnapshot extends Delivery {
  cityName: string;
  branchName: string;
  address: string;
  postcode?: string;
}
export type CheckoutOrder = Omit<CreateOrder, 'paymentMethod' | 'delivery'> & {
  paymentMethod: PaymentMethod;
  delivery: Delivery;
};
export type CheckoutReceipt = Omit<OrderReceipt, 'status' | 'paymentMethod' | 'delivery'> & {
  status: 'demo' | 'placed';
  paymentMethod?: PaymentMethod;
  delivery?: DeliverySnapshot;
};
export type PaymentStatus =
  | 'creating'
  | 'pending'
  | 'paid'
  | 'failed'
  | 'expired'
  | 'reversed'
  | 'reconciliation_required'
  | 'cod_due';
export interface Payment {
  provider: PaymentMethod;
  status: PaymentStatus;
  expiresAt?: string;
  checkout?: {
    kind: 'redirect' | 'form';
    url: string;
    fields?: { data: string; signature: string };
  };
}
export interface Selection {
  paymentMethod: PaymentMethod | '';
  carrier: Carrier | '';
  city: City | null;
  branch: Branch | null;
}
export const emptySelection: Selection = {
  paymentMethod: '',
  carrier: '',
  city: null,
  branch: null,
};
export const commerceError = 'checkout.unavailable';
export function record(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}
function nonempty(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}
export function isCarrier(value: unknown): value is Carrier {
  return value === 'nova_poshta' || value === 'ukrposhta';
}
export function isMethod(value: unknown): value is PaymentMethod {
  return value === 'monobank' || value === 'liqpay' || value === 'cod';
}
export function isDelivery(value: unknown): value is DeliverySnapshot {
  return (
    record(value) &&
    value.country === 'UA' &&
    isCarrier(value.carrier) &&
    nonempty(value.cityId) &&
    nonempty(value.branchId) &&
    nonempty(value.cityName) &&
    nonempty(value.branchName) &&
    nonempty(value.address) &&
    (value.postcode === undefined || nonempty(value.postcode))
  );
}
function invalid(): never {
  throw new Error(commerceError);
}
export async function loadOptions(signal: AbortSignal) {
  const [delivery, payment] = await Promise.all([
    api<unknown>('/delivery/options', { signal }),
    api<unknown>('/payments/options', { signal }),
  ]);
  if (
    !record(delivery) ||
    delivery.country !== 'UA' ||
    !Array.isArray(delivery.carriers) ||
    !record(payment) ||
    !Array.isArray(payment.methods)
  )
    return invalid();
  const carriers: Partial<Record<Carrier, boolean>> = {};
  const methods: Partial<Record<PaymentMethod, boolean>> = {};
  for (const entry of delivery.carriers) {
    if (
      !record(entry) ||
      !isCarrier(entry.id) ||
      typeof entry.available !== 'boolean' ||
      entry.id in carriers
    )
      return invalid();
    carriers[entry.id] = entry.available;
  }
  for (const entry of payment.methods) {
    if (
      !record(entry) ||
      !isMethod(entry.id) ||
      typeof entry.available !== 'boolean' ||
      entry.id in methods
    )
      return invalid();
    methods[entry.id] = entry.available;
  }
  return { carriers, methods };
}
export async function loadPlaces<T extends City | Branch>(
  kind: 'cities' | 'branches',
  carrier: Carrier,
  cityId: string,
  query: string,
  page: number,
  signal: AbortSignal,
): Promise<{ items: T[]; hasMore: boolean }> {
  const search = new URLSearchParams({ carrier, q: query, page: String(page) });
  if (kind === 'branches') search.set('cityId', cityId);
  const value = await api<unknown>(`/delivery/${kind}?${search}`, { signal });
  if (
    !record(value) ||
    !Array.isArray(value.items) ||
    value.items.length > 100 ||
    typeof value.hasMore !== 'boolean'
  )
    return invalid();
  for (const item of value.items) {
    if (!record(item) || !nonempty(item.id) || !nonempty(item.name)) return invalid();
    if (
      kind === 'cities'
        ? typeof item.region !== 'string'
        : !nonempty(item.address) ||
          (item.kind !== 'branch' && item.kind !== 'locker') ||
          (item.postcode !== undefined && !nonempty(item.postcode))
    )
      return invalid();
  }
  if (
    new Set(value.items.map((item: Record<string, unknown>) => item.id)).size !== value.items.length
  )
    return invalid();
  return { items: value.items as T[], hasMore: value.hasMore };
}
export function paymentDeadline(expiresAt: unknown): number | null {
  if (
    typeof expiresAt !== 'string' ||
    !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)$/.test(expiresAt)
  )
    return null;
  const deadline = Date.parse(expiresAt);
  return Number.isFinite(deadline) ? deadline : null;
}

export function validatePayment(
  value: unknown,
): value is Omit<Payment, 'expiresAt'> & { expiresAt?: unknown } {
  if (
    !record(value) ||
    !isMethod(value.provider) ||
    typeof value.status !== 'string' ||
    ![
      'creating',
      'pending',
      'paid',
      'failed',
      'expired',
      'reversed',
      'reconciliation_required',
      'cod_due',
    ].includes(value.status)
  )
    return false;
  if ((value.provider === 'cod') !== (value.status === 'cod_due')) return false;
  if (value.checkout === undefined) return true;
  const checkout = value.checkout;
  if (!record(checkout) || typeof checkout.url !== 'string') return false;
  try {
    const url = new URL(checkout.url);
    if (url.protocol !== 'https:' || url.username || url.password || url.port || url.hash)
      return false;
    if (value.provider === 'monobank')
      return (
        checkout.kind === 'redirect' &&
        url.hostname === 'pay.mbnk.biz' &&
        checkout.fields === undefined
      );
    return (
      value.provider === 'liqpay' &&
      checkout.kind === 'form' &&
      url.hostname === 'www.liqpay.ua' &&
      record(checkout.fields) &&
      nonempty(checkout.fields.data) &&
      nonempty(checkout.fields.signature)
    );
  } catch {
    return false;
  }
}
export async function paymentRequest(
  action: 'session' | 'status',
  requestId: string,
  method: PaymentMethod,
  signal?: AbortSignal,
): Promise<Payment> {
  const value = await api<unknown>(`/payments/${action}`, {
    method: 'POST',
    body: JSON.stringify({ requestId }),
    signal,
  });
  if (!validatePayment(value) || value.provider !== method) return invalid();
  const { expiresAt, ...payment } = value;
  return {
    ...payment,
    expiresAt: paymentDeadline(expiresAt) !== null ? (expiresAt as string) : undefined,
  };
}
