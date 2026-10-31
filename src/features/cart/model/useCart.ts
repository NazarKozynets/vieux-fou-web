import { useEffect, useState } from 'react';
import { readStorage, writeStorage } from '../../../shared/lib/storage';
import { readCart } from './cart';

export function useCart() {
  const [cart, setCart] = useState(() => readCart(readStorage('vf-cart-v1')));
  useEffect(() => {
    writeStorage('vf-cart-v1', JSON.stringify({ version: 1, items: cart }));
  }, [cart]);
  return { cart, setCart };
}
