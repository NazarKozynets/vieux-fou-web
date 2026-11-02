import { BrandIcon } from '../../../shared/ui/BrandIcon';
import { useI18n } from '../../../shared/i18n/useI18n';

export function EmptyCart({ waiting, onClose }: { waiting: boolean; onClose: () => void }) {
  const { t } = useI18n();
  return (
    <div className="empty-bag">
      <BrandIcon name="bag" size={48} />
      <h3>{waiting ? t('Корзина сохранена') : t('Корзина пуста')}</h3>
      <p>
        {waiting
          ? t('Для оформления дождитесь загрузки товаров и условий доставки.')
          : t('Добавьте товары из каталога.')}
      </p>
      <button className="button dark full" onClick={onClose}>
        {t('Перейти в каталог')} <BrandIcon name="arrow-right" size={18} />
      </button>
    </div>
  );
}
