import { useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { BrandIcon } from '../../../shared/ui/BrandIcon';
import { useI18n } from '../../../shared/i18n/useI18n';
import type { Product } from '../model/types';
import { catalogPresentation } from '../model/catalog-presentation';
import { money } from '../../../shared/lib/money';

interface Props {
  product: Product;
  colors?: number;
  priority?: boolean;
  position?: number;
  detail?: ReactNode;
  cover?: ReactNode;
  showVariantColor?: boolean;
  favorite: boolean;
  onFavorite: () => void;
  onOpen: () => void;
}

export function ProductCard({
  product,
  colors = 1,
  priority = false,
  position = 1,
  detail,
  cover,
  showVariantColor = false,
  favorite,
  onFavorite,
  onOpen,
}: Props) {
  const { t } = useI18n();
  const title = t(product.modelName ?? product.name);

  return (
    <article
      className={'product-card' + (detail ? ' product-card--featured' : '')}
      data-position={((position - 1) % 4) + 1}
    >
      <div className="product-image-wrap">
        <button
          className="product-image-button"
          onClick={onOpen}
          aria-label={t('Открыть') + ' ' + title}
        >
          {cover ?? <ProductArtwork product={product} priority={priority} />}
        </button>
        <button
          className={'icon-button favorite' + (favorite ? ' is-favorite' : '')}
          onClick={onFavorite}
          aria-label={(favorite ? t('Убрать из избранного:') : t('В избранное:')) + ' ' + title}
          aria-pressed={favorite}
        >
          <BrandIcon name="heart" size={19} filled={favorite} />
        </button>
      </div>
      <div className="product-card-info">
        <h3>
          <button className="product-title" onClick={onOpen}>
            {title}
          </button>
        </h3>
        <p className="product-price">{money(product.price)}</p>
        <p className="product-color">
          {showVariantColor && (
            <span
              className="product-color-swatch"
              aria-hidden="true"
              style={{ backgroundColor: product.colorHex }}
            />
          )}
          {showVariantColor || colors === 1
            ? t(product.color)
            : t('catalog.colorCount', { 0: colors })}
        </p>
        <button className="product-buy" onClick={onOpen}>
          {t(colors > 1 ? 'catalog.chooseVariant' : 'Выбрать размер')}{' '}
          <BrandIcon name="arrow-right" size={16} />
        </button>
      </div>
      {detail}
    </article>
  );
}

function ProductArtwork({ product, priority }: { product: Product; priority: boolean }) {
  const { t } = useI18n();
  const [failedCutout, setFailedCutout] = useState<string | null>(null);
  const presentation = catalogPresentation(product.image);
  const artwork = presentation && presentation.src !== failedCutout ? presentation : null;
  const cropStyle = artwork
    ? ({
        '--art-ratio': artwork.crop.width / artwork.crop.height,
        '--image-width': `${(artwork.width / artwork.crop.width) * 100}%`,
        '--image-left': `${(-artwork.crop.left / artwork.crop.width) * 100}%`,
        '--image-top': `${(-artwork.crop.top / artwork.crop.height) * 100}%`,
      } as CSSProperties)
    : undefined;

  return (
    <>
      {artwork ? (
        <span className="product-art" style={cropStyle}>
          <img
            draggable={false}
            src={artwork.src}
            alt={t(product.name)}
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : 'auto'}
            width={artwork.width}
            height={artwork.height}
            onError={() => setFailedCutout(artwork.src)}
          />
        </span>
      ) : (
        <img
          draggable={false}
          src={product.image}
          alt={t(product.name)}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
          width="1080"
          height="1440"
        />
      )}
    </>
  );
}
