import { BrandIcon } from '../../../shared/ui/BrandIcon';
import { useI18n } from '../../../shared/i18n/useI18n';
import type { OrderReceipt } from '../../../shared/api/types';
import { money } from '../../../shared/lib/money';

export function OrderSuccess({ receipt, onClose }: { receipt: OrderReceipt; onClose: () => void }) {
  const { t } = useI18n();
  return (
    <div className="order-success">
      <div className="success-symbol">
        <BrandIcon name="check" size={34} />
      </div>
      <h3>{t('Тестовый заказ сохранён')}</h3>
      <p className="receipt-number">{receipt.number}</p>
      <p>
        {t('Итого:')} {money(receipt.total)}
      </p>
      <p className="muted">
        {t('Это пробное оформление. Деньги не списывались, отправка и письмо не создавались.')}
      </p>
      <button className="button dark full" onClick={onClose}>
        {t('Вернуться к товарам')} <BrandIcon name="arrow-right" size={18} />
      </button>
    </div>
  );
}
