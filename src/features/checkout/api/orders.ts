import { api } from '../../../shared/api/http';
import type { CreateOrder, OrderReceipt } from '../../../shared/api/types';

export async function createOrder(order: CreateOrder) {
  const receipt = await api<OrderReceipt>('/orders', {
    method: 'POST',
    body: JSON.stringify(order),
  });
  // An HTTP success without the saved receipt must never clear a selection.
  if (
    !receipt ||
    typeof receipt.id !== 'string' ||
    !receipt.id ||
    typeof receipt.number !== 'string' ||
    !receipt.number ||
    receipt.currency !== 'UAH' ||
    receipt.status !== 'demo' ||
    !Number.isSafeInteger(receipt.subtotal) ||
    receipt.subtotal < 0 ||
    !Number.isSafeInteger(receipt.shipping) ||
    receipt.shipping < 0 ||
    receipt.total !== receipt.subtotal + receipt.shipping ||
    !Array.isArray(receipt.items) ||
    typeof receipt.createdAt !== 'string'
  ) {
    throw new Error('Магазин не подтвердил сохранение заказа. Попробуйте ещё раз.');
  }
  return receipt;
}
