import { BrandIcon } from '../../../shared/ui/BrandIcon';
import { useI18n } from '../../../shared/i18n/useI18n';
import { useState } from 'react';
import type { StoreConfig } from '../../../shared/api/types';
import type { Product, Size } from '../model/types';
import { money } from '../../../shared/lib/money';
import { Modal } from '../../../shared/ui/Modal';
import { canBuySize } from '../model/variants';

export function ProductDetail({
  product,
  colors = [product],
  config,
  onClose,
  onAdd,
  onCart,
  onColorChange,
}: {
  product: Product;
  colors?: Product[];
  config: StoreConfig | null;
  onClose: () => void;
  onAdd: (size: Size, product: Product) => void;
  onCart: () => void;
  onColorChange?: (product: Product) => void;
}) {
  const { t, locale } = useI18n();
  const [previousColor, setPreviousColor] = useState(product.id);
  const [size, setSize] = useState<Size | null>(null);
  const [error, setError] = useState(false);
  const [guide, setGuide] = useState(false);
  const [added, setAdded] = useState(false);
  const [imageIndex, setImageIndex] = useState(0);
  if (product.id !== previousColor) {
    setPreviousColor(product.id);
    setImageIndex(0);
    setSize(null);
    setError(false);
    setAdded(false);
  }
  const images = [...new Set([product.image, ...(product.images ?? [])])];
  const labels = images.map((image, index) => {
    if (/-front\.[a-z0-9]+$/i.test(image)) {
      return { alt: t('вид спереди'), name: t('Вид спереди'), text: t('Спереди') };
    }
    if (/-back\.[a-z0-9]+$/i.test(image)) {
      return { alt: t('вид сзади'), name: t('Вид сзади'), text: t('Сзади') };
    }
    const label = t('catalog.photoNumber', { 0: index + 1 });
    return { alt: label, name: label, text: label };
  });
  const view = imageIndex < images.length ? imageIndex : 0;
  const title = t(product.modelName ?? product.name);
  const sizeAvailable = size
    ? canBuySize(product, size)
    : product.sizes.some((value) => canBuySize(product, value));
  const measureFormat = new Intl.NumberFormat(locale === 'uk' ? 'uk-UA' : 'en-GB');
  const measurements = product.measurements ?? [];

  return (
    <Modal title={title} onClose={onClose} className="product-modal">
      <div className="detail-image">
        <img
          draggable={false}
          src={images[view]}
          alt={`${title} — ${t(product.color)}, ${labels[view].alt}`}
        />
        {images.length > 1 ? (
          <div
            className={
              images.length > 2 ? 'gallery-controls gallery-controls-scroll' : 'gallery-controls'
            }
            role="group"
            aria-label={t('Ракурсы изделия')}
          >
            {images.map((image, index) => (
              <button
                key={image}
                onClick={() => setImageIndex(index)}
                className={view === index ? 'selected' : ''}
                aria-label={labels[index].name}
                aria-pressed={view === index}
              >
                <span>{String(index + 1).padStart(2, '0')}</span>
                {labels[index].text}
              </button>
            ))}
          </div>
        ) : null}
      </div>
      <div className="detail-content">
        <p className="eyebrow">
          {t('Vieux Fou · Артикул')} {product.id}
        </p>
        <h2>{title}</h2>
        <p className="detail-price">{money(product.price)}</p>
        <p className="detail-description">{t(product.description)}</p>
        {colors.length > 1 && onColorChange ? (
          <div className="detail-color color-options" role="group" aria-label={t('catalog.colors')}>
            {colors.map((color) => (
              <button
                key={color.id}
                type="button"
                aria-pressed={color.id === product.id}
                onClick={() => onColorChange(color)}
              >
                <span
                  className="color-swatch"
                  aria-hidden="true"
                  style={{ backgroundColor: color.colorHex }}
                />
                {t(color.color)}
              </button>
            ))}
          </div>
        ) : (
          <p className="detail-color">
            <span
              className="color-swatch"
              aria-hidden="true"
              style={{ backgroundColor: product.colorHex }}
            />
            {t(product.color)}
          </p>
        )}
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
            {measurements.length ? (
              <table>
                <caption>{t('catalog.measurements')}</caption>
                <thead>
                  <tr>
                    <th scope="col">{t('Размер')}</th>
                    <th scope="col">{t('catalog.widthCm')}</th>
                    <th scope="col">{t('catalog.lengthCm')}</th>
                  </tr>
                </thead>
                <tbody>
                  {measurements.map(({ size, widthCm, lengthCm }) => (
                    <tr key={size}>
                      <th scope="row">{size}</th>
                      <td>{measureFormat.format(widthCm)}</td>
                      <td>{measureFormat.format(lengthCm)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p>{t('catalog.measurementsUnavailable')}</p>
            )}
          </div>
        ) : null}
        <div className="size-options" role="group" aria-label={t('Выберите размер')}>
          {(['XS', 'S', 'M', 'L', 'XL'] as Size[]).map((value) => (
            <button
              key={value}
              className={size === value ? 'selected' : ''}
              disabled={!canBuySize(product, value)}
              aria-label={
                canBuySize(product, value) ? undefined : t('catalog.unavailableSize', { 0: value })
              }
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
        {!sizeAvailable ? (
          <p className="form-error" role="status">
            {t(size ? 'catalog.sizeUnavailable' : 'catalog.colorUnavailable')}
          </p>
        ) : null}
        <button
          className="button dark full"
          disabled={!sizeAvailable}
          onClick={() => {
            if (!size) {
              setError(true);
              return;
            }
            onAdd(size, product);
            setAdded(true);
          }}
        >
          {added && sizeAvailable ? (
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
