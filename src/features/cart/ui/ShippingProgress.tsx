import { Check } from 'lucide-react';
import type { StoreConfig } from '../../../shared/api/types';
import { money } from '../../../shared/lib/money';

export function ShippingProgress({
  subtotal,
  config,
}: {
  subtotal: number;
  config: StoreConfig | null;
}) {
  const remaining = config ? Math.max(0, config.freeShippingFrom - subtotal) : null;
  return (
    <div className="shipping-progress">
      <p>
        {remaining === null ? (
          <>Условия доставки временно недоступны</>
        ) : remaining ? (
          <>Ещё {money(remaining)} до бесплатной доставки</>
        ) : (
          <>
            Доставка за наш счёт <Check size={14} />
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
