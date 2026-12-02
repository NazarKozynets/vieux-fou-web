import { BrandIcon } from '../../../shared/ui/BrandIcon';
import { useI18n } from '../../../shared/i18n/useI18n';
import { money } from '../../../shared/lib/money';
import type { CheckoutReceipt, Payment } from '../api/commerce';
import './checkout.css';
interface Props {
  receipt: CheckoutReceipt;
  payment: Payment | null;
  paymentPending: boolean;
  paymentError: string;
  onRetryPayment: () => void;
  onRefreshPayment: () => void;
  onClose: () => void;
  onNewOrder?: () => void;
}
export function OrderSuccess({
  receipt,
  payment,
  paymentPending,
  paymentError,
  onRetryPayment,
  onRefreshPayment,
  onClose,
  onNewOrder,
}: Props) {
  const { t } = useI18n();
  return (
    <div className="order-success">
      <div className="success-symbol">
        <BrandIcon name="check" size={34} />
      </div>
      <h3>{t(receipt.status === 'demo' ? 'Тестовый заказ сохранён' : 'checkout.saved')}</h3>
      <p className="receipt-number">{receipt.number}</p>
      <p>
        {t('Итого:')} {money(receipt.total)}
      </p>
      {receipt.delivery ? (
        <p className="muted">
          {receipt.delivery.cityName} · {receipt.delivery.branchName}
          <br />
          {receipt.delivery.address}
        </p>
      ) : null}
      {receipt.status === 'demo' ? (
        <p className="muted">
          {t('Это пробное оформление. Деньги не списывались, отправка и письмо не создавались.')}
        </p>
      ) : (
        <PaymentDetails
          receipt={receipt}
          payment={payment}
          paymentPending={paymentPending}
          paymentError={paymentError}
          onRetryPayment={onRetryPayment}
          onRefreshPayment={onRefreshPayment}
        />
      )}
      {onNewOrder ? (
        <button className="text-button" disabled={paymentPending} onClick={onNewOrder}>
          {t('checkout.newOrder')}
        </button>
      ) : null}
      <button className="button dark full" onClick={onClose}>
        {t('Вернуться к товарам')} <BrandIcon name="arrow-right" size={18} />
      </button>
    </div>
  );
}

type PaymentDetailsProps = Omit<Props, 'onClose' | 'onNewOrder'>;
function canRetryPayment(payment: Payment | null, hasError: boolean) {
  if (!payment) return true;
  if (!['creating', 'pending', 'failed'].includes(payment.status)) return false;
  if (payment.checkout) return false;
  return hasError || payment.status !== 'creating';
}
function PaymentDetails({
  receipt,
  payment,
  paymentPending,
  paymentError,
  onRetryPayment,
  onRefreshPayment,
}: PaymentDetailsProps) {
  const { t } = useI18n();
  const checkout =
    payment && ['pending', 'failed'].includes(payment.status) ? payment.checkout : undefined;
  return (
    <div className="checkout-payment" aria-live="polite">
      <p className="checkout-payment-status">
        {t(payment ? `checkout.status.${payment.status}` : 'checkout.statusUnknown')}
      </p>
      <p className="checkout-help">
        {t(receipt.paymentMethod === 'cod' ? 'checkout.codHelp' : 'checkout.savedHelp')}
      </p>
      {paymentError ? (
        <p className="form-error" role="alert">
          {t(paymentError)}
        </p>
      ) : null}
      {payment?.status === 'expired' ? (
        <p className="checkout-help">{t('checkout.expiredHelp')}</p>
      ) : null}
      <BankHandoff checkout={checkout} />
      {canRetryPayment(payment, Boolean(paymentError)) ? (
        <button className="button dark full" disabled={paymentPending} onClick={onRetryPayment}>
          {t(paymentPending ? 'checkout.paymentStarting' : 'checkout.retryPayment')}
        </button>
      ) : null}
      <button className="text-button" disabled={paymentPending} onClick={onRefreshPayment}>
        {t('checkout.refreshStatus')}
      </button>
    </div>
  );
}
function BankHandoff({ checkout }: { checkout: Payment['checkout'] }) {
  const { t } = useI18n();
  if (!checkout) return null;
  if (checkout.kind === 'redirect')
    return (
      <a className="button dark full" href={checkout.url}>
        {t('checkout.payAtBank')} <BrandIcon name="arrow-right" size={18} />
      </a>
    );
  if (!checkout.fields) return null;
  return (
    <form method="POST" action={checkout.url}>
      <input type="hidden" name="data" value={checkout.fields.data} />
      <input type="hidden" name="signature" value={checkout.fields.signature} />
      <button className="button dark full" type="submit">
        {t('checkout.payAtBank')} <BrandIcon name="arrow-right" size={18} />
      </button>
    </form>
  );
}
