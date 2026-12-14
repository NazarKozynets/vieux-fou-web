import { useI18n } from '../../shared/i18n/useI18n';
import type { StoreConfig } from '../../shared/api/types';
import { money } from '../../shared/lib/money';
import { Modal } from '../../shared/ui/Modal';
import type { Info } from './Brand';

const titles = {
  story: 'О магазине',
  delivery: 'Доставка и возврат',
  contact: 'Контакты',
};
export function InfoDialog({
  info,
  onClose,
  config,
}: {
  info: Exclude<Info, null>;
  config: StoreConfig | null;
  onClose: () => void;
}) {
  const { t } = useI18n();
  return (
    <Modal title={t(titles[info])} className="info-modal" onClose={onClose}>
      <div className="info-body">
        <h2>{t(titles[info])}</h2>
        {info === 'story' ? (
          <>
            <p>
              {t(
                'Vieux Fou в переводе с французского — «безумный старик». Старик в тумане — персонаж бренда.',
              )}
            </p>
            <p>{t('brand.about')}</p>
            <p>
              {t(
                'Сейчас на сайте доступны тестовые товары и оформление заказа. Оплата и реальная доставка пока не подключены.',
              )}
            </p>
          </>
        ) : info === 'delivery' ? (
          <>
            <h3>{t('Стоимость доставки')}</h3>
            <p>
              {config ? (
                <>
                  {t('Доставка по Украине —')} {money(config.shippingPrice)}
                  {t('. Для заказов от')} {money(config.freeShippingFrom)} {t('— бесплатно.')}
                </>
              ) : (
                t('Условия доставки временно недоступны. Попробуйте обновить каталог.')
              )}
            </p>
            <h3>{t('Тестовый режим')}</h3>
            <p>
              {t(
                'Заказ сохраняется без оплаты и отправки. Перевозчик, сроки, способы оплаты и условия возврата будут указаны перед запуском продаж.',
              )}
            </p>
          </>
        ) : (
          <p>
            {t(
              'Контакты магазина и ссылки на социальные сети будут добавлены перед запуском продаж.',
            )}
          </p>
        )}
      </div>
    </Modal>
  );
}
