import type { Product, Size } from './types';

export function modelKey(product: Product): string {
  return product.modelId ? `model:${product.modelId}` : `product:${product.id}`;
}

export function groupByModel(products: readonly Product[]) {
  const groups = new Map<string, Product[]>();
  for (const product of products) {
    const key = modelKey(product);
    const group = groups.get(key);
    if (group) group.push(product);
    else groups.set(key, [product]);
  }
  return groups;
}

export function canBuySize(product: Product | undefined, size: Size): boolean {
  if (!product?.sizes.includes(size)) return false;
  return product.availability === undefined
    ? !product.modelId
    : Array.isArray(product.availability) &&
        product.availability.some((entry) => entry.size === size && entry.available === true);
}
