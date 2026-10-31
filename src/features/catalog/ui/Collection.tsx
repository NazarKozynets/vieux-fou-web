import { useState } from 'react';
import { ArrowRight, Heart, SlidersHorizontal, X } from 'lucide-react';
import type { Category, Product } from '../../../entities/product/model/types';
import { ProductCard } from '../../../entities/product/ui/ProductCard';
import { categories } from '../../../entities/product/model/categories';

export function Collection({
  products,
  loading,
  error,
  onRetry,
  category,
  onCategory,
  favorites,
  favoritesOnly,
  onShowAll,
  onFavorite,
  onSelect,
}: {
  products: Product[];
  loading: boolean;
  error: string;
  onRetry: () => void;
  category: 'all' | Category;
  onCategory: (category: 'all' | Category) => void;
  favorites: Set<string>;
  favoritesOnly: boolean;
  onShowAll: () => void;
  onFavorite: (id: string) => void;
  onSelect: (product: Product) => void;
}) {
  const [sort, setSort] = useState('featured');
  const visible = products.filter(
    (product) =>
      (category === 'all' || product.category === category) &&
      (!favoritesOnly || favorites.has(product.id)),
  );
  if (sort === 'price-asc') visible.sort((a, b) => a.price - b.price);
  if (sort === 'price-desc') visible.sort((a, b) => b.price - a.price);
  return (
    <section id="collection" className="collection" aria-labelledby="collection-title">
      <div className="collection-heading">
        <div>
          <p className="eyebrow">LE VESTIAIRE / 001</p>
          <h2 id="collection-title">
            {favoritesOnly ? (
              <>
                Личный <i>выбор.</i>
              </>
            ) : (
              <>
                Первая <i>глава.</i>
              </>
            )}
          </h2>
        </div>
        <p>
          Между повседневным
          <br />и особенным — <i>только ты.</i>
        </p>
        <span className="collection-index">
          {String(visible.length).padStart(2, '0')}
          <small>ÉTUDES</small>
        </span>
      </div>
      <div className="collection-toolbar">
        <div className="category-tabs" role="group" aria-label="Категории товаров">
          {categories.map((item) => (
            <button
              key={item.id}
              className={category === item.id && !favoritesOnly ? 'selected' : ''}
              onClick={() => onCategory(item.id)}
            >
              {item.label}
              {item.id === 'all' ? <sup>{products.length}</sup> : null}
            </button>
          ))}
          {favoritesOnly ? (
            <button className="selected favorite-tab" onClick={onShowAll}>
              Избранное <X size={12} />
            </button>
          ) : null}
        </div>
        <label className="sort-control">
          <SlidersHorizontal size={14} />
          <span className="sr-only">Сортировка</span>
          <select
            aria-label="Сортировка"
            value={sort}
            onChange={(event) => setSort(event.target.value)}
          >
            <option value="featured">По умолчанию</option>
            <option value="price-asc">Сначала дешевле</option>
            <option value="price-desc">Сначала дороже</option>
          </select>
        </label>
      </div>
      {error ? (
        <div className="catalog-message" role="alert">
          <h3>Нужно ещё немного времени.</h3>
          <p>{error}</p>
          <button className="button dark" onClick={onRetry}>
            ПОПРОБОВАТЬ СНОВА <ArrowRight size={17} />
          </button>
        </div>
      ) : loading ? (
        <div className="product-grid" aria-label="Загрузка коллекции" aria-busy="true">
          {[1, 2, 3, 4].map((id) => (
            <div className="product-skeleton" key={id}>
              <div />
              <span />
            </div>
          ))}
        </div>
      ) : visible.length ? (
        <div className="product-grid">
          {visible.map((product, index) => (
            <ProductCard
              key={product.id}
              product={product}
              index={index + 1}
              favorite={favorites.has(product.id)}
              onFavorite={() => onFavorite(product.id)}
              onOpen={() => onSelect(product)}
            />
          ))}
        </div>
      ) : (
        <div className="catalog-message">
          <Heart size={30} strokeWidth={1} />
          <h3>Место для любимого.</h3>
          <p>Сохраняй вещи, которые хочется носить.</p>
          <button className="text-button" onClick={onShowAll}>
            Вся коллекция <ArrowRight size={16} />
          </button>
        </div>
      )}
      <div className="collection-colophon">
        <span>VIEUX FOU — LES PREMIÈRES PIÈCES</span>
        <p>
          У каждой вещи <i>свой почерк.</i>
        </p>
        <span>FIN DE LA SÉLECTION / 001</span>
      </div>
    </section>
  );
}
