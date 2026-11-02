import { BrandIcon } from '../../../shared/ui/BrandIcon';
import { useI18n } from '../../../shared/i18n/useI18n';
import type { Product } from '../model/types';
import { money } from '../../../shared/lib/money';

interface Props {
  product: Product;
  priority?: boolean;
  favorite: boolean;
  onFavorite: () => void;
  onOpen: () => void;
}
export function ProductCard({ product, priority = false, favorite, onFavorite, onOpen }: Props) {
  const { t } = useI18n();
  return (
    <article className="product-card">
      <div className="product-image-wrap">
        <button
          className="product-image-button"
          onClick={onOpen}
          aria-label={t('Открыть') + ' ' + t(product.name)}
        >
          <img
            draggable={false}
            src={product.image}
            alt={t(product.name)}
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : 'auto'}
            width="1080"
            height="1440"
          />
          {product.images?.[1] ? (
            <img
              draggable={false}
              className="product-back-image"
              src={product.images[1]}
              alt=""
              loading="lazy"
              width="1080"
              height="1440"
            />
          ) : null}
        </button>
        <button
          className={'icon-button favorite' + (favorite ? ' is-favorite' : '')}
          onClick={onFavorite}
          aria-label={
            (favorite ? t('Убрать из избранного:') + ' ' : t('В избранное:') + ' ') +
            t(product.name)
          }
          aria-pressed={favorite}
        >
          <BrandIcon name="heart" size={19} filled={favorite} />
        </button>
      </div>
      <div className="product-card-info">
        <h3>
          <button className="product-title" onClick={onOpen}>
            {t(product.name)}
          </button>
        </h3>
        <p className="product-color">{t(product.color)}</p>
        <p className="product-price">{money(product.price)}</p>
        <button className="product-buy" onClick={onOpen}>
          {t('Выбрать размер')}
        </button>
      </div>
    </article>
  );
}
