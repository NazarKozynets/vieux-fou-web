import { api } from '../../../shared/api/http';
import type { Product, StoreConfig } from '../../../shared/api/types';

export async function loadStorefront(signal: AbortSignal) {
  const [products, config] = await Promise.all([
    loadProducts(signal),
    api<StoreConfig>('/store-config', { signal }),
  ]);
  if (
    !config ||
    config.currency !== 'UAH' ||
    !Number.isSafeInteger(config.shippingPrice) ||
    config.shippingPrice < 0 ||
    !Number.isSafeInteger(config.freeShippingFrom) ||
    config.freeShippingFrom <= 0
  ) {
    throw new Error('Не удалось загрузить условия доставки. Попробуйте ещё раз.');
  }
  return { products, config };
}

export async function loadProducts(signal: AbortSignal) {
  const products = await api<Product[]>('/products', { signal, cache: 'no-store' });
  if (!Array.isArray(products)) throw new Error('Не удалось выполнить запрос. Попробуйте ещё раз.');
  return products;
}
