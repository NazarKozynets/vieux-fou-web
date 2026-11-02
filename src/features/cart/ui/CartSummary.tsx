import { BrandIcon } from '../../../shared/ui/BrandIcon';
import { useI18n } from '../../../shared/i18n/useI18n';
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
  const { t } = useI18n();
  return (
    <div className="cart-summary">
      <div>
        <span>{t('Сумма')}</span>
        <span>{money(subtotal)}</span>
      </div>
      <div>
        <span>{t('Доставка')}</span>
        <span>
          {shipping === null ? t('Уточняется') : shipping ? money(shipping) : t('Бесплатно')}
        </span>
      </div>
      <div className="cart-total">
        <span>{t('ИТОГО')}</span>
        <span>{shipping === null ? t('Уточняется') : money(subtotal + shipping)}</span>
      </div>
      {error ? (
        <p className="form-error" role="alert">
          {t(error)}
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
          {t('ОФОРМИТЬ ЗАКАЗ')} <BrandIcon name="arrow-right" size={18} />
        </button>
      ) : (
        <button
          key="submit-order"
          className="button dark full"
          type="submit"
          form="checkout-form"
          disabled={pending || !ready}
        >
          {pending ? t('СОХРАНЯЕМ…') : t('СОЗДАТЬ ТЕСТОВЫЙ ЗАКАЗ')}
          <BrandIcon name="arrow-right" size={18} />
        </button>
      )}
      <p className="summary-note">
        {step === 'bag'
          ? t('Стоимость доставки включена в итоговую сумму.')
          : t('Заказ сохранится только в этом магазине.')}
      </p>
    </div>
  );
}
