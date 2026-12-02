import { useI18n } from '../../../shared/i18n/useI18n';
import './checkout.css';
interface Props {
  pending: boolean;
  error: string;
  onRetry: () => void;
  onAbandon: () => void;
}
export function OrderRecovery({ pending, error, onRetry, onAbandon }: Props) {
  const { t } = useI18n();
  return (
    <div className="checkout-recovery">
      <h3>{t('checkout.recoveryTitle')}</h3>
      <p className="checkout-help">{t('checkout.recoveryHelp')}</p>
      {pending ? <p role="status">{t('checkout.recoveryLoading')}</p> : null}
      {error ? (
        <p role="alert" className="form-error">
          {t(error)}
        </p>
      ) : null}
      <button className="button dark full" disabled={pending} onClick={onRetry}>
        {t('checkout.recoveryRetry')}
      </button>
      <p className="checkout-help">{t('checkout.abandonHelp')}</p>
      <button className="text-button" disabled={pending} onClick={onAbandon}>
        {t('checkout.abandon')}
      </button>
    </div>
  );
}
