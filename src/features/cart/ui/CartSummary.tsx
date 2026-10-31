import { ArrowRight } from 'lucide-react';
import { money } from '../../../shared/lib/money';

interface Props {
  subtotal: number;
  shipping: number | null;
  step: 'bag' | 'checkout';
  error: string;
  pending: boolean;
  ready: boolean;
  onCheckout: () => void;
}
export function CartSummary({
  subtotal,
  shipping,
  step,
  error,
  pending,
  ready,
  onCheckout,
}: Props) {
  return (
    <div className="cart-summary">
      <div>
        <span>Сумма</span>
        <span>{money(subtotal)}</span>
      </div>
      <div>
        <span>Доставка</span>
        <span>{shipping === null ? 'Уточняется' : shipping ? money(shipping) : 'Бесплатно'}</span>
      </div>
      <div className="cart-total">
        <span>ИТОГО</span>
        <span>{shipping === null ? 'Уточняется' : money(subtotal + shipping)}</span>
      </div>
      {error ? (
        <p className="form-error" role="alert">
          {error}
        </p>
      ) : null}
      {step === 'bag' ? (
        <button
          key="open-checkout"
          type="button"
          className="button dark full"
          disabled={!ready}
          onClick={onCheckout}
        >
          ОФОРМИТЬ ЗАКАЗ <ArrowRight size={18} />
        </button>
      ) : (
        <button
          key="submit-order"
          className="button dark full"
          type="submit"
          form="checkout-form"
          disabled={pending || !ready}
        >
          {pending ? 'СОХРАНЯЕМ…' : 'СОЗДАТЬ ТЕСТОВЫЙ ЗАКАЗ'}
          <ArrowRight size={18} />
        </button>
      )}
      <p className="summary-note">
        {step === 'bag'
          ? 'Стоимость доставки включена в итоговую сумму.'
          : 'Заказ сохранится только в этом магазине.'}
      </p>
    </div>
  );
}
