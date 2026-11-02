import { BrandIcon } from '../../../shared/ui/BrandIcon';
import { useI18n } from '../../../shared/i18n/useI18n';
import type { Product } from '../../../entities/product/model/types';
import { ProductCard } from '../../../entities/product/ui/ProductCard';

interface Props {
  products: Product[];
  loading: boolean;
  error: string;
  favorites: ReadonlySet<string>;
  favoritesOnly: boolean;
  onRetry: () => void;
  onReset: () => void;
  onFavorite: (id: string) => void;
  onSelect: (product: Product) => void;
}

export function CatalogResults({
  products,
  loading,
  error,
  favorites,
  favoritesOnly,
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
      <div className="product-grid" aria-label={t('Загрузка товаров')} aria-busy="true">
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
  if (!products.length) {
    const emptyFavorites = favoritesOnly && !favorites.size;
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
  return (
    <div className="product-grid">
      {products.map((product, index) => (
        <ProductCard
          key={product.id}
          product={product}
          priority={index < 2}
          favorite={favorites.has(product.id)}
          onFavorite={() => onFavorite(product.id)}
          onOpen={() => onSelect(product)}
        />
      ))}
    </div>
  );
}
