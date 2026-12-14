import type { ReactNode } from 'react';
import { CatalogDetail } from './CatalogDetail';
import { catalogPresentation } from '../../../entities/product/model/catalog-presentation';
import { BrandIcon } from '../../../shared/ui/BrandIcon';
import { useI18n } from '../../../shared/i18n/useI18n';
import type { Product } from '../../../entities/product/model/types';
import { modelKey } from '../../../entities/product/model/variants';
import { ProductCard } from '../../../entities/product/ui/ProductCard';
import { campaignImageDirectory, campaignLookFor } from '../model/campaign';

interface Props {
  models: { product: Product; colors: number; favorite: boolean }[];
  loading: boolean;
  error: string;
  hasFavorites: boolean;
  favoritesOnly: boolean;
  showDetails?: boolean;
  campaign?: boolean;
  scene?: ReactNode;
  onRetry: () => void;
  onReset: () => void;
  onFavorite: (product: Product) => void;
  onSelect: (product: Product) => void;
}

export function CatalogResults({
  models,
  loading,
  error,
  hasFavorites,
  favoritesOnly,
  showDetails = true,
  campaign = false,
  scene,
  onRetry,
  onReset,
  onFavorite,
  onSelect,
}: Props) {
  const { t } = useI18n();
  if (error)
    return (
      <div className="catalog-message" role="alert">
        <h2>{t('Не удалось загрузить товары')}</h2>
        <p>{t(error)}</p>
        <button className="button dark" onClick={onRetry}>
          {t('Попробовать снова')} <BrandIcon name="arrow-right" size={17} />
        </button>
      </div>
    );
  if (loading)
    return (
      <div
        className={'product-grid catalog-gallery' + (campaign ? ' catalog-gallery--campaign' : '')}
        aria-label={t('Загрузка товаров')}
        aria-busy="true"
      >
        {[1, 2, 3, 4].map((id) => (
          <div className="product-skeleton" key={id}>
            <div />
            <span />
            <span />
            <span />
            <span />
          </div>
        ))}
      </div>
    );
  if (!models.length) {
    const emptyFavorites = favoritesOnly && !hasFavorites;
    return (
      <div className="catalog-message">
        <h2>{emptyFavorites ? t('В избранном пока нет товаров') : t('Товары не найдены')}</h2>
        <p>
          {emptyFavorites
            ? t('Нажмите на сердечко в карточке, чтобы сохранить товар.')
            : t('Измените запрос или сбросьте выбранные фильтры.')}
        </p>
        <button className="button" onClick={onReset}>
          {t('Показать все товары')}
        </button>
      </div>
    );
  }
  if (scene) return scene;

  const detailProduct =
    showDetails && !favoritesOnly && models.length >= 3
      ? models.find(({ product }) => catalogPresentation(product.image)?.detail)?.product
      : undefined;
  const detailImage = detailProduct ? catalogPresentation(detailProduct.image)?.detail : undefined;
  return (
    <div
      className={
        'product-grid catalog-gallery' +
        (campaign ? ' catalog-gallery--campaign' : '') +
        (detailProduct && detailImage ? ' catalog-gallery--editorial' : '')
      }
    >
      {models.map(({ product, colors, favorite }, index) => {
        const look = campaign ? campaignLookFor(product.id) : undefined;
        const cover = look && `${campaignImageDirectory}/${look.image}`;
        return (
          <ProductCard
            key={modelKey(product)}
            product={product}
            colors={colors}
            position={index + 1}
            priority={index < 2}
            favorite={favorite}
            showVariantColor={campaign}
            onFavorite={() => onFavorite(product)}
            onOpen={() => onSelect(product)}
            cover={
              cover && (
                <img
                  className="campaign-cover"
                  data-look={look?.image}
                  src={`${cover}-768.webp`}
                  srcSet={`${cover}-384.webp 384w, ${cover}-768.webp 768w`}
                  sizes="(max-width: 767px) calc((100vw - 32px - clamp(14px, 2.15vw, 32px)) / 2), (max-width: 1023px) calc((100vw - 64px - clamp(14px, 2.15vw, 32px)) / 2), (max-width: 1439px) 45vw, 642px"
                  alt={t(product.name)}
                  width={768}
                  height={960}
                  loading={index < 2 ? 'eager' : 'lazy'}
                  decoding="async"
                />
              )
            }
            detail={
              product.id === detailProduct?.id && detailImage ? (
                <CatalogDetail product={product} image={detailImage} onSelect={onSelect} />
              ) : undefined
            }
          />
        );
      })}
    </div>
  );
}
