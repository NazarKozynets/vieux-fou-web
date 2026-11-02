import { BrandIcon } from '../../../shared/ui/BrandIcon';
import { useI18n } from '../../../shared/i18n/useI18n';
import { useState } from 'react';
import type { StoreConfig } from '../../../shared/api/types';
import type { Product, Size } from '../model/types';
import { money } from '../../../shared/lib/money';
import { Modal } from '../../../shared/ui/Modal';

export function ProductDetail({
  product,
  config,
  onClose,
  onAdd,
  onCart,
}: {
  product: Product;
  config: StoreConfig | null;
  onClose: () => void;
  onAdd: (size: Size) => void;
  onCart: () => void;
}) {
  const { t } = useI18n();
  const [size, setSize] = useState<Size | null>(null);
  const [error, setError] = useState(false);
  const [guide, setGuide] = useState(false);
  const [added, setAdded] = useState(false);
  const [view, setView] = useState(0);
  const images = product.images?.length ? product.images : [product.image];
  const viewLabel = view === 0 ? t('вид спереди') : t('вид сзади');

  return (
    <Modal title={t(product.name)} onClose={onClose} className="product-modal">
      <div className="detail-image">
        <img
          draggable={false}
          src={images[view]}
          alt={`${t(product.name)} — ${t(product.color)}, ${viewLabel}`}
        />
        {images.length > 1 ? (
          <div className="gallery-controls" role="group" aria-label={t('Ракурсы изделия')}>
            {images.map((image, index) => (
              <button
                key={image}
                onClick={() => setView(index)}
                className={view === index ? 'selected' : ''}
                aria-label={index === 0 ? t('Вид спереди') : t('Вид сзади')}
                aria-pressed={view === index}
              >
                <span>{String(index + 1).padStart(2, '0')}</span>
                {index === 0 ? t('Спереди') : t('Сзади')}
              </button>
            ))}
          </div>
        ) : null}
      </div>
      <div className="detail-content">
        <p className="eyebrow">
          {t('Vieux Fou · Артикул')} {product.id}
        </p>
        <h2>{t(product.name)}</h2>
        <p className="detail-price">{money(product.price)}</p>
        <p className="detail-description">{t(product.description)}</p>
        <p className="detail-color">
          <span className="color-swatch" style={{ backgroundColor: product.colorHex }} />
          {t(product.color)}
        </p>
        {product.id === 'vf-tee-02' ? (
          <div className="product-preview">
            <a
              className="product-preview-link"
              href="/fitting-preview"
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${t('fitting.open')} — ${t('fitting.newTab')}`}
            >
              <span>{t('fitting.open')}</span>
              <BrandIcon name="arrow-right" className="product-preview-arrow" size={18} />
            </a>
            <small>{t('fitting.sampleNotice')}</small>
          </div>
        ) : null}
        <div className="size-label">
          <span>
            {t('Размер')} {size ? `/ ${size}` : ''}
          </span>
          <button className="text-button" onClick={() => setGuide(!guide)} aria-expanded={guide}>
            <BrandIcon name="ruler" size={15} /> {t('Размерная сетка')}
          </button>
        </div>
        {guide ? (
          <div className="size-guide">
            <p>{t('Ориентир по обхвату груди, см')}</p>
            <div className="size-guide-grid">
              {[
                ['XS', '82–88'],
                ['S', '88–94'],
                ['M', '94–100'],
                ['L', '100–108'],
                ['XL', '108–116'],
              ].map(([label, value]) => (
                <div key={label}>
                  <strong>{label}</strong>
                  <span>{value}</span>
                </div>
              ))}
            </div>
            <small>
              {t(
                'Демонстрационные размеры. Финальные мерки будут уточнены после утверждения образца.',
              )}
            </small>
          </div>
        ) : null}
        <div className="size-options" role="group" aria-label={t('Выберите размер')}>
          {(['XS', 'S', 'M', 'L', 'XL'] as Size[]).map((value) => (
            <button
              key={value}
              className={size === value ? 'selected' : ''}
              disabled={!product.sizes.includes(value)}
              aria-pressed={size === value}
              onClick={() => {
                setSize(value);
                setError(false);
                setAdded(false);
              }}
            >
              {value}
            </button>
          ))}
        </div>
        {error ? (
          <p className="form-error" role="alert">
            {t('Сначала выберите размер.')}
          </p>
        ) : null}
        <button
          className="button dark full"
          onClick={() => {
            if (!size) {
              setError(true);
              return;
            }
            onAdd(size);
            setAdded(true);
          }}
        >
          {added ? (
            <>
              <span>{t('Добавлено в корзину')}</span>
              <BrandIcon name="check" size={19} />
            </>
          ) : (
            <>
              <span>{t('Добавить в корзину')}</span>
              <BrandIcon name="arrow-right" size={19} />
            </>
          )}
        </button>
        {added ? (
          <button className="text-button view-cart" onClick={onCart}>
            {t('Перейти в корзину')} <BrandIcon name="arrow-right" size={15} />
          </button>
        ) : null}
        <p className="detail-note">
          {config ? (
            <>
              {t('Бесплатная доставка от')} {money(config.freeShippingFrom)}
            </>
          ) : (
            t('Условия доставки временно недоступны')
          )}
        </p>
        <div className="product-accordions">
          <details>
            <summary>{t('Посадка')}</summary>
            <p>{t(product.fit)}</p>
          </details>
          <details>
            <summary>{t('Состав и уход')}</summary>
            <p>{t(product.composition)}</p>
          </details>
          <details>
            <summary>{t('Доставка')}</summary>
            <p>
              {config ? (
                <>
                  {t('Демонстрационный расчёт для Украины:')} {money(config.shippingPrice)}
                  {t(', бесплатно от')} {money(config.freeShippingFrom)}
                  {t('. Реальная отправка в этой версии не выполняется.')}
                </>
              ) : (
                t('Условия доставки временно недоступны. Попробуйте обновить каталог.')
              )}
            </p>
          </details>
        </div>
      </div>
    </Modal>
  );
}
