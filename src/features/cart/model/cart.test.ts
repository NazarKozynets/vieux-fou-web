import { describe, expect, it } from 'vitest';
import type { CartItem } from '../../../shared/api/types';
import { addItem, readCart, setQuantity } from './cart';

const item: CartItem = { productId: 'vf-tee-01', size: 'M', quantity: 1 };

describe('persistent cart', () => {
  it('restores valid cart data', () => {
    expect(readCart(JSON.stringify({ version: 1, items: [item] }))).toEqual([item]);
  });
  it('recovers from malformed or outdated stored data', () => {
    expect(readCart('{')).toEqual([]);
    expect(readCart(JSON.stringify({ version: 0, items: [item] }))).toEqual([]);
    expect(readCart(null)).toEqual([]);
  });
  it('drops invalid items without losing valid items', () => {
    expect(
      readCart(
        JSON.stringify({
          version: 1,
          items: [item, { ...item, size: 'XXXL' }, { ...item, quantity: -1 }, null],
        }),
      ),
    ).toEqual([item]);
  });
  it('merges the same size and keeps other sizes separate', () => {
    expect(addItem([item], { ...item, quantity: 2 })).toEqual([{ ...item, quantity: 3 }]);
    expect(addItem([item], { ...item, size: 'L' })).toHaveLength(2);
  });
  it('caps quantities at ten', () => {
    expect(addItem([{ ...item, quantity: 9 }], { ...item, quantity: 3 })[0]).toMatchObject({
      quantity: 10,
    });
    expect(setQuantity([item], item.productId, item.size, 99)[0]).toMatchObject({ quantity: 10 });
  });
  it('removes an item when quantity reaches zero', () => {
    expect(setQuantity([item], item.productId, item.size, 0)).toEqual([]);
  });
  it('leaves the original cart unchanged', () => {
    const original = [{ ...item }];
    addItem(original, item);
    expect(original).toEqual([item]);
  });
});
