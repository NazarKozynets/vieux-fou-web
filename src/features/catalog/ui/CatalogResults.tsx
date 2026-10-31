import { ArrowRight } from 'lucide-react';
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
  if (error)
    return (
      <div className="catalog-message" role="alert">
        <h2>Не удалось загрузить товары</h2>
        <p>{error}</p>
        <button className="button dark" onClick={onRetry}>
          Попробовать снова <ArrowRight size={17} />
        </button>
      </div>
    );
  if (loading)
    return (
      <div className="product-grid" aria-label="Загрузка товаров" aria-busy="true">
        {[1, 2, 3, 4].map((id) => (
          <div className="product-skeleton" key={id}>
            <div />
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
        <h2>{emptyFavorites ? 'В избранном пока нет товаров' : 'Товары не найдены'}</h2>
        <p>
          {emptyFavorites
            ? 'Нажмите на сердечко в карточке, чтобы сохранить товар.'
            : 'Измените запрос или сбросьте выбранные фильтры.'}
        </p>
        <button className="button" onClick={onReset}>
          Показать все товары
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
