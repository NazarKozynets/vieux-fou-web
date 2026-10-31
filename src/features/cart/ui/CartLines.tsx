import { Minus, Plus, Trash2 } from 'lucide-react';
import type { CartItem, Product } from '../../../shared/api/types';
import { money } from '../../../shared/lib/money';

export type CartLine = CartItem & { product: Product };
export function CartLines({
  lines,
  onQuantity,
}: {
  lines: CartLine[];
  onQuantity: (id: string, size: string, quantity: number) => void;
}) {
  return (
    <div className="cart-lines">
      {lines.map((item) => (
        <div className="cart-line" key={`${item.productId}-${item.size}`}>
          <img src={item.product.image} alt={item.product.name} />
          <div className="cart-line-info">
            <h3>{item.product.name}</h3>
            <p>
              {item.product.color} / {item.size}
            </p>
            <strong>{money(item.product.price)}</strong>
            <div className="quantity-control">
              <button
                className="icon-button"
                aria-label={`Уменьшить количество ${item.product.name}`}
                onClick={() => onQuantity(item.productId, item.size, item.quantity - 1)}
              >
                <Minus size={14} />
              </button>
              <span>{item.quantity}</span>
              <button
                className="icon-button"
                aria-label={`Увеличить количество ${item.product.name}`}
                disabled={item.quantity >= 10}
                onClick={() => onQuantity(item.productId, item.size, item.quantity + 1)}
              >
                <Plus size={14} />
              </button>
            </div>
          </div>
          <button
            className="icon-button remove-item"
            aria-label={`Удалить ${item.product.name}`}
            onClick={() => onQuantity(item.productId, item.size, 0)}
          >
            <Trash2 size={17} />
          </button>
        </div>
      ))}
    </div>
  );
}
