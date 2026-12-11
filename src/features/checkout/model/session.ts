import { isPlacedReceipt } from '../api/orders';
import { record, type CheckoutReceipt } from '../api/commerce';
import { rememberOrder } from '../../../entities/order/model/order-history';
const key = 'vf-checkout-session-v1';
export interface SavedCheckout {
  requestId: string;
  receipt: CheckoutReceipt;
  awaitingReservation?: true;
}
export function readCheckout(): SavedCheckout | null {
  try {
    const value: unknown = JSON.parse(sessionStorage.getItem(key) ?? 'null');
    if (
      !record(value) ||
      typeof value.requestId !== 'string' ||
      !/^[0-9a-f-]{36}$/i.test(value.requestId) ||
      !record(value.receipt)
    )
      return null;
    const receipt = value.receipt;
    if (!isPlacedReceipt(receipt)) return null;
    return {
      requestId: value.requestId,
      receipt,
      ...(value.awaitingReservation === true ? { awaitingReservation: true as const } : {}),
    };
  } catch {
    return null;
  }
}
export function saveCheckout(
  requestId: string,
  receipt: CheckoutReceipt,
  awaitingReservation = false,
) {
  rememberOrder(receipt);
  // Only public receipt fields: never persist customer/contact input or bank form credentials.
  const {
    id,
    number,
    subtotal,
    shipping,
    total,
    currency,
    status,
    items,
    createdAt,
    paymentMethod,
    delivery,
  } = receipt;
  const publicItems = items.map(({ productId, name, size, quantity, unitPrice }) => ({
    productId,
    name,
    size,
    quantity,
    unitPrice,
  }));
  try {
    sessionStorage.setItem(
      key,
      JSON.stringify({
        requestId,
        ...(awaitingReservation ? { awaitingReservation: true } : {}),
        receipt: {
          id,
          number,
          subtotal,
          shipping,
          total,
          currency,
          status,
          items: publicItems,
          createdAt,
          paymentMethod,
          delivery: delivery
            ? {
                country: delivery.country,
                carrier: delivery.carrier,
                cityId: delivery.cityId,
                branchId: delivery.branchId,
                cityName: delivery.cityName,
                branchName: delivery.branchName,
                address: delivery.address,
                postcode: delivery.postcode,
              }
            : undefined,
        },
      }),
    );
    return true;
  } catch {
    /* The UUID-only pending key remains available for receipt recovery. */
    return false;
  }
}

export function clearCheckout() {
  try {
    sessionStorage.removeItem(key);
    sessionStorage.removeItem(pendingKey);
  } catch {
    /* Restricted storage. */
  }
}

const pendingKey = 'vf-checkout-pending-v1';
export function readPendingRequest(): string | null {
  try {
    const value = sessionStorage.getItem(pendingKey);
    return value && /^[0-9a-f-]{36}$/i.test(value) ? value : null;
  } catch {
    return null;
  }
}
export function savePendingRequest(requestId: string): boolean {
  try {
    sessionStorage.setItem(pendingKey, requestId);
    return sessionStorage.getItem(pendingKey) === requestId;
  } catch {
    return false;
  }
}
export function clearPendingRequest() {
  try {
    sessionStorage.removeItem(pendingKey);
  } catch {
    /* Restricted storage. */
  }
}
