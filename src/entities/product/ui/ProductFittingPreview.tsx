import { BrandIcon } from '../../../shared/ui/BrandIcon';
import { useI18n } from '../../../shared/i18n/useI18n';
import { useFittingPublication } from '../../../shared/api/fitting-publication';

export function ProductFittingPreview({
  productId,
  size,
  color,
}: {
  productId: string;
  size: string | null;
  color?: string;
}) {
  const { t } = useI18n();
  const { data } = useFittingPublication(productId);
  if (!data) return null;
  const colours = new Set(data.variants.map((variant) => variant.color));
  const candidates = data.variants.filter(
    (variant) =>
      !color || (variant.catalogColor ? variant.catalogColor === color : colours.size === 1),
  );
  const prepared = candidates.filter((variant) => !size || variant.size === size.toLowerCase());
  const variant = prepared.length === 1 ? prepared[0] : null;
  if (!variant)
    return size ? <p className="product-preview">{t('fitting.unpreparedSize')}</p> : null;
  const query = new URLSearchParams({
    product: productId,
    size: variant.size,
    color: variant.color,
  });
  const url = `/fitting-preview?${query}`;
  return (
    <div className="product-preview">
      <a
        className="product-preview-link"
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${t('fitting.open')} — ${t('fitting.newTab')}`}
      >
        <span>{t('fitting.open')}</span>
        <BrandIcon name="arrow-right" className="product-preview-arrow" size={18} />
      </a>
      {!size ? (
        <small>
          {t('fitting.availableSize')} {variant.size.toUpperCase()}
        </small>
      ) : null}
      <small>{t('fitting.approximate')}</small>
    </div>
  );
}
