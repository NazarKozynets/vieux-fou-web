import { ArrowRight, Check } from 'lucide-react';
import type { OrderReceipt } from '../../../shared/api/types';
import { money } from '../../../shared/lib/money';

export function OrderSuccess({ receipt, onClose }: { receipt: OrderReceipt; onClose: () => void }) {
  return (
    <div className="order-success">
      <div className="success-symbol">
        <Check size={34} strokeWidth={1.3} />
      </div>
      <h3>Тестовый заказ сохранён</h3>
      <p className="receipt-number">{receipt.number}</p>
      <p>Итого: {money(receipt.total)}</p>
      <p className="muted">
        Это пробное оформление. Деньги не списывались, отправка и письмо не создавались.
      </p>
      <button className="button dark full" onClick={onClose}>
        ПРОДОЛЖИТЬ ЗНАКОМСТВО <ArrowRight size={18} />
      </button>
    </div>
  );
}
