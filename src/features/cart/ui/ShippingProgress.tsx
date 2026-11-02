import { BrandIcon } from '../../../shared/ui/BrandIcon';
import { useI18n } from '../../../shared/i18n/useI18n';
import type { StoreConfig } from '../../../shared/api/types';
import { money } from '../../../shared/lib/money';

export function ShippingProgress({
  subtotal,
  config,
}: {
  subtotal: number;
  config: StoreConfig | null;
}) {
  const { t } = useI18n();
  const remaining = config ? Math.max(0, config.freeShippingFrom - subtotal) : null;
  return (
    <div className="shipping-progress">
      <p>
        {remaining === null ? (
          <>{t('Условия доставки временно недоступны')}</>
        ) : remaining ? (
          <>
            {t('Ещё')} {money(remaining)} {t('до бесплатной доставки')}
          </>
        ) : (
          <>
            {t('Доставка за наш счёт')} <BrandIcon name="check" size={14} />
          </>
        )}
      </p>
      <div>
        <span
          style={{
            width: `${config ? Math.min(100, (subtotal / config.freeShippingFrom) * 100) : 0}%`,
          }}
        />
      </div>
    </div>
  );
}
