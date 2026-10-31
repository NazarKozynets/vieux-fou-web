import { useState } from 'react';
import { ArrowRight, Check, Ruler } from 'lucide-react';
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
  const [size, setSize] = useState<Size | null>(null);
  const [error, setError] = useState(false);
  const [guide, setGuide] = useState(false);
  const [added, setAdded] = useState(false);
  const [view, setView] = useState(0);
  const images = product.images?.length ? product.images : [product.image];
  const viewLabel = view === 0 ? 'вид спереди' : 'вид сзади';

  return (
    <Modal title={product.name} onClose={onClose} className="product-modal">
      <div className="detail-image">
        <img src={images[view]} alt={`${product.name} — ${product.color}, ${viewLabel}`} />
        {images.length > 1 ? (
          <div className="gallery-controls" role="group" aria-label="Ракурсы изделия">
            {images.map((image, index) => (
              <button
                key={image}
                onClick={() => setView(index)}
                className={view === index ? 'selected' : ''}
                aria-label={index === 0 ? 'Вид спереди' : 'Вид сзади'}
                aria-pressed={view === index}
              >
                <span>{String(index + 1).padStart(2, '0')}</span>
                {index === 0 ? 'Спереди' : 'Сзади'}
              </button>
            ))}
          </div>
        ) : null}
      </div>
      <div className="detail-content">
        <p className="eyebrow">PREMIÈRE ÉTUDE / {product.tag ?? 'VIEUX FOU'}</p>
        <h2>{product.name}</h2>
        <p className="detail-price">{money(product.price)}</p>
        <p className="detail-description">{product.description}</p>
        <p className="detail-color">
          <span className="color-swatch" style={{ backgroundColor: product.colorHex }} />
          {product.color}
        </p>
        <div className="size-label">
          <span>РАЗМЕР {size ? `/ ${size}` : ''}</span>
          <button className="text-button" onClick={() => setGuide(!guide)} aria-expanded={guide}>
            <Ruler size={15} /> Размерная сетка
          </button>
        </div>
        {guide ? (
          <div className="size-guide">
            <p>Ориентир по обхвату груди, см</p>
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
              Демонстрационные размеры. Финальные мерки будут уточнены после утверждения образца.
            </small>
          </div>
        ) : null}
        <div className="size-options" role="group" aria-label="Выберите размер">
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
            Сначала выберите размер.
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
              <span>ДОБАВЛЕНО В КОРЗИНУ</span>
              <Check size={19} />
            </>
          ) : (
            <>
              <span>ДОБАВИТЬ В КОРЗИНУ</span>
              <ArrowRight size={19} />
            </>
          )}
        </button>
        {added ? (
          <button className="text-button view-cart" onClick={onCart}>
            Перейти в корзину <ArrowRight size={15} />
          </button>
        ) : null}
        <p className="detail-note">
          {config ? (
            <>Бесплатная доставка от {money(config.freeShippingFrom)}</>
          ) : (
            'Условия доставки временно недоступны'
          )}
        </p>
        <div className="product-accordions">
          <details>
            <summary>ПОСАДКА</summary>
            <p>{product.fit}</p>
          </details>
          <details>
            <summary>СОСТАВ И УХОД</summary>
            <p>{product.composition}</p>
          </details>
          <details>
            <summary>ДОСТАВКА</summary>
            <p>
              {config ? (
                <>
                  Демонстрационный расчёт для Украины: {money(config.shippingPrice)}, бесплатно от{' '}
                  {money(config.freeShippingFrom)}. Реальная отправка в этой версии не выполняется.
                </>
              ) : (
                'Условия доставки временно недоступны. Попробуйте обновить коллекцию.'
              )}
            </p>
          </details>
        </div>
      </div>
    </Modal>
  );
}
