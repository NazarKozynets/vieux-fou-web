import { BrandIcon } from '../../../shared/ui/BrandIcon';
import { useI18n } from '../../../shared/i18n/useI18n';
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
  const { t } = useI18n();
  return (
    <div className="cart-lines">
      {lines.map((item) => (
        <div className="cart-line" key={`${item.productId}-${item.size}`}>
          <img draggable={false} src={item.product.image} alt={t(item.product.name)} />
          <div className="cart-line-info">
            <h3>{t(item.product.name)}</h3>
            <p>
              {t(item.product.color)} / {item.size}
            </p>
            <strong>{money(item.product.price)}</strong>
            <div className="quantity-control">
              <button
                className="icon-button"
                aria-label={t('Уменьшить количество {0}', { 0: t(item.product.name) })}
                onClick={() => onQuantity(item.productId, item.size, item.quantity - 1)}
              >
                <BrandIcon name="minus" size={14} />
              </button>
              <span>{item.quantity}</span>
              <button
                className="icon-button"
                aria-label={t('Увеличить количество {0}', { 0: t(item.product.name) })}
                disabled={item.quantity >= 10}
                onClick={() => onQuantity(item.productId, item.size, item.quantity + 1)}
              >
                <BrandIcon name="plus" size={14} />
              </button>
            </div>
          </div>
          <button
            className="icon-button remove-item"
            aria-label={t('Удалить {0}', { 0: t(item.product.name) })}
            onClick={() => onQuantity(item.productId, item.size, 0)}
          >
            <BrandIcon name="trash" size={17} />
          </button>
        </div>
      ))}
    </div>
  );
}
