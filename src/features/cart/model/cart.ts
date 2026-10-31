import type { CartItem } from '../../../shared/api/types';

const sizes = new Set(['XS', 'S', 'M', 'L', 'XL']);

export function readCart(raw: string | null): CartItem[] {
  try {
    const data: unknown = JSON.parse(raw ?? 'null');
    if (
      !data ||
      typeof data !== 'object' ||
      !('version' in data) ||
      data.version !== 1 ||
      !('items' in data) ||
      !Array.isArray(data.items)
    ) {
      return [];
    }
    return data.items
      .slice(0, 20)
      .filter(
        (item): item is CartItem =>
          !!item &&
          typeof item === 'object' &&
          typeof item.productId === 'string' &&
          sizes.has(item.size) &&
          Number.isInteger(item.quantity) &&
          item.quantity > 0 &&
          item.quantity <= 10,
      )
      .reduce<CartItem[]>((cart, item) => addItem(cart, item), []);
  } catch {
    return [];
  }
}

export function addItem(cart: CartItem[], item: CartItem): CartItem[] {
  const exists = cart.some((line) => line.productId === item.productId && line.size === item.size);
  if (!exists) {
    return [...cart, { ...item, quantity: Math.min(10, item.quantity) }];
  }
  return cart.map((line) =>
    line.productId === item.productId && line.size === item.size
      ? { ...line, quantity: Math.min(10, line.quantity + item.quantity) }
      : line,
  );
}

export function setQuantity(
  cart: CartItem[],
  productId: string,
  size: string,
  quantity: number,
): CartItem[] {
  return cart
    .map((line) =>
      line.productId === productId && line.size === size
        ? { ...line, quantity: Math.max(0, Math.min(10, Math.floor(quantity))) }
        : line,
    )
    .filter((line) => line.quantity > 0);
}
