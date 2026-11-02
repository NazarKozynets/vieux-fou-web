import { useI18n } from '../../shared/i18n/useI18n';
export function CartHeader({
  saved,
  step,
  count,
}: {
  saved: boolean;
  step: 'bag' | 'checkout';
  count: number;
}) {
  const { t } = useI18n();
  return (
    <div className="drawer-header">
      <p className="eyebrow">Vieux Fou</p>
      <h2>
        {saved ? (
          t('Заказ сохранён')
        ) : step === 'checkout' ? (
          t('Оформление заказа')
        ) : (
          <>
            {t('КОРЗИНА')} <sup>({count})</sup>
          </>
        )}
      </h2>
    </div>
  );
}
