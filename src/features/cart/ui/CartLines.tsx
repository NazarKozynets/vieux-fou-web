import { BrandIcon } from '../../../shared/ui/BrandIcon';
import { useI18n } from '../../../shared/i18n/useI18n';
import type { CartItem, Product } from '../../../shared/api/types';
import { money } from '../../../shared/lib/money';

export type CartLine = CartItem & { product?: Product; available: boolean; short?: boolean };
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
      {lines.map((item) => {
        const name = item.product ? t(item.product.modelName ?? item.product.name) : item.productId;
        const variant = item.product ? `${t(item.product.color)} / ${item.size}` : item.size;
        const label = `${name}, ${variant}`;
        return (
          <div className="cart-line" key={`${item.productId}-${item.size}`}>
            {item.product ? (
              <img draggable={false} src={item.product.image} alt="" />
            ) : (
              <span className="cart-line-placeholder" aria-hidden="true">
                <BrandIcon name="bag" size={24} />
              </span>
            )}
            <div className="cart-line-info">
              <h3>{name}</h3>
              <p>{variant}</p>
              {item.product ? <strong>{money(item.product.price)}</strong> : null}
              {!item.available || item.short ? (
                <p className="cart-stock" role="status">
                  {t(item.available ? 'cart.stockQuantity' : 'cart.stockUnavailable')}
                </p>
              ) : null}
              <div className="quantity-control">
                <button
                  className="icon-button"
                  aria-label={t('Уменьшить количество {0}', { 0: label })}
                  onClick={() => onQuantity(item.productId, item.size, item.quantity - 1)}
                >
                  <BrandIcon name="minus" size={14} />
                </button>
                <span>{item.quantity}</span>
                <button
                  className="icon-button"
                  aria-label={t('Увеличить количество {0}', { 0: label })}
                  disabled={!item.available || item.short || item.quantity >= 10}
                  onClick={() => onQuantity(item.productId, item.size, item.quantity + 1)}
                >
                  <BrandIcon name="plus" size={14} />
                </button>
              </div>
            </div>
            <button
              className="icon-button remove-item"
              aria-label={t('Удалить {0}', { 0: label })}
              onClick={() => onQuantity(item.productId, item.size, 0)}
            >
              <BrandIcon name="trash" size={17} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
