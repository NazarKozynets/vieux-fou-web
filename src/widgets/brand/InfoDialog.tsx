import { ArrowRight, ArrowUpRight } from 'lucide-react';
import type { StoreConfig } from '../../shared/api/types';
import { money } from '../../shared/lib/money';
import { Modal } from '../../shared/ui/Modal';
import { Monogram, Wordmark, type Info } from './Brand';

const infoTitles = {
  story: 'О Vieux Fou',
  delivery: 'Доставка и возврат',
  contact: 'Контакты',
  privacy: 'Конфиденциальность',
};

export function InfoDialog({
  info,
  onClose,
  onCollection,
  config,
}: {
  info: Exclude<Info, null>;
  config: StoreConfig | null;
  onClose: () => void;
  onCollection: () => void;
}) {
  return (
    <Modal
      title={infoTitles[info]}
      className={`info-modal ${info === 'story' ? 'story-modal' : ''}`}
      onClose={onClose}
    >
      {info === 'story' ? (
        <>
          <div className="story-image">
            <img
              src="/images/clo/maille-detail.webp"
              alt="Деталь оригинальной монограммы Vieux Fou"
            />
            <Monogram />
          </div>
          <div className="story-body">
            <p className="eyebrow">L’ESPRIT VIEUX FOU</p>
            <h2>
              Немного безумия.
              <br />
              <i>Много себя.</i>
            </h2>
            <p>
              Vieux Fou — «старый безумец». Для нас это свобода выбирать свой путь и сохранять
              собственный почерк. Без лишних объяснений.
            </p>
            <p>
              Первая глава — футболки с монограммой и молочный трикотаж с бордовыми акцентами.
              Знакомые формы, в которых хочется заметить детали: линию воротника, расположение
              знака, подпись на спине.
            </p>
            <p>
              В этой версии представлены авторские визуальные образцы. Они помогают познакомиться с
              будущей коллекцией.
            </p>
            <Wordmark className="story-signature" />
            <button
              className="button dark"
              onClick={() => {
                onClose();
                onCollection();
              }}
            >
              ОТКРЫТЬ КОЛЛЕКЦИЮ <ArrowUpRight size={19} />
            </button>
          </div>
        </>
      ) : (
        <div className="info-body">
          <p className="eyebrow">VIEUX FOU / INFORMATIONS</p>
          <h2>
            {info === 'delivery'
              ? 'Доставка и возврат'
              : info === 'contact'
                ? 'Будем на связи.'
                : 'Твои данные.'}
          </h2>
          {info === 'delivery' ? (
            <>
              <h3>Первая версия магазина</h3>
              <p>
                Сейчас доступно тестовое оформление. Заказ сохраняется, но реальная отправка и
                оплата не выполняются.
              </p>
              <h3>Расчёт доставки</h3>
              <p>
                {config ? (
                  <>
                    Для примера выбрана доставка по Украине: {money(config.shippingPrice)}. От{' '}
                    {money(config.freeShippingFrom)} доставка бесплатная.
                  </>
                ) : (
                  'Условия доставки временно недоступны. Попробуйте обновить коллекцию.'
                )}
              </p>
              <h3>Реальные условия</h3>
              <p>
                Сроки, перевозчик, способы оплаты и условия возврата будут добавлены перед запуском
                продаж.
              </p>
            </>
          ) : info === 'contact' ? (
            <>
              <p>
                Контакты команды и ссылки на официальные соцсети появятся здесь к запуску магазина.
              </p>
              <p>
                Пока можно познакомиться с коллекцией и оставить email для следующих глав Vieux Fou.
              </p>
              <button
                className="button dark"
                onClick={() => {
                  onClose();
                  document.getElementById('newsletter-title')?.scrollIntoView();
                }}
              >
                ОСТАВИТЬ EMAIL <ArrowRight size={18} />
              </button>
            </>
          ) : (
            <>
              <h3>Что сохраняется</h3>
              <p>
                Корзина и избранное хранятся в браузере. При тестовом заказе контактные данные и
                состав заказа сохраняются в локальной базе магазина. Публичного доступа к ним нет.
              </p>
              <h3>Подписка</h3>
              <p>
                Email сохраняется в локальном списке только после согласия. В этой версии отправка
                писем не подключена.
              </p>
              <h3>Управление данными</h3>
              <p>
                Корзину и избранное можно очистить через интерфейс или данные браузера. Контакт для
                запросов на удаление данных будет указан перед запуском магазина.
              </p>
            </>
          )}
        </div>
      )}
    </Modal>
  );
}
