import type { CSSProperties } from 'react';
import type { CatalogImage } from '../../../entities/product/model/catalog-presentation';
import type { Product } from '../../../entities/product/model/types';
import { useI18n } from '../../../shared/i18n/useI18n';

export function CatalogDetail({
  product,
  image,
  onSelect,
}: {
  product: Product;
  image: CatalogImage;
  onSelect: (product: Product) => void;
}) {
  const { t } = useI18n();
  const cropStyle = {
    '--detail-ratio': image.crop.width / image.crop.height,
    '--detail-width': `${(image.width / image.crop.width) * 100}%`,
    '--detail-left': `${(-image.crop.left / image.crop.width) * 100}%`,
    '--detail-top': `${(-image.crop.top / image.crop.height) * 100}%`,
  } as CSSProperties;
  return (
    <figure className="catalog-detail" aria-label={t('catalog.detailAlt', { 0: t(product.name) })}>
      <button
        type="button"
        className="catalog-detail-media"
        style={cropStyle}
        aria-label={t('catalog.detailAlt', { 0: t(product.name) })}
        onClick={() => onSelect(product)}
      >
        <img
          src={image.src}
          alt={t('catalog.detailAlt', { 0: t(product.name) })}
          width={image.width}
          height={image.height}
          loading="lazy"
        />
      </button>
    </figure>
  );
}
