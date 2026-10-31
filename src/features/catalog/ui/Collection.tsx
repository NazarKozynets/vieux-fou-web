import { useState } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import type { Category, Product, Size } from '../../../entities/product/model/types';
import { CatalogFilters } from './CatalogFilters';
import { CatalogResults } from './CatalogResults';
import { CategoryRail } from './CategoryRail';
import { filterProducts, type CatalogSort } from '../model/filter-products';

interface Props {
  products: Product[];
  loading: boolean;
  error: string;
  onRetry: () => void;
  query: string;
  onQuery: (query: string) => void;
  category: 'all' | Category;
  onCategory: (category: 'all' | Category) => void;
  favorites: Set<string>;
  favoritesOnly: boolean;
  onShowAll: () => void;
  onFavorite: (id: string) => void;
  onSelect: (product: Product) => void;
}
export function Collection({
  products,
  loading,
  error,
  onRetry,
  query,
  onQuery,
  category,
  onCategory,
  favorites,
  favoritesOnly,
  onShowAll,
  onFavorite,
  onSelect,
}: Props) {
  const [sort, setSort] = useState<CatalogSort>('featured');
  const [sizes, setSizes] = useState<Size[]>([]);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const visible = filterProducts(
    products,
    { category, query, sizes, minPrice, maxPrice, favorites, favoritesOnly },
    sort,
  );
  const filterCount = sizes.length + Number(minPrice !== '') + Number(maxPrice !== '');
  function resetFilters() {
    setSizes([]);
    setMinPrice('');
    setMaxPrice('');
    onCategory('all');
  }
  function resetAll() {
    resetFilters();
    onQuery('');
    onShowAll();
  }
  return (
    <section id="collection" className="catalog store-container" aria-labelledby="catalog-title">
      <div className="store-intro">
        <h1 id="catalog-title">Магазин.</h1>
        <div className="store-intro-description">
          <p>Футболки и свитеры.</p>
          <span>Одежда Vieux Fou.</span>
        </div>
      </div>
      <CategoryRail
        products={products}
        category={category}
        favoritesOnly={favoritesOnly}
        onCategory={onCategory}
      />
      <div id="catalog-products" className="catalog-heading">
        <div className="catalog-section-title">
          <h2>{favoritesOnly ? 'Избранное.' : 'Каталог.'}</h2>
          {!loading && !error ? (
            <span className="catalog-count" role="status">
              Товаров: {visible.length}
            </span>
          ) : null}
        </div>
        <div className="catalog-controls">
          {favoritesOnly ? (
            <button className="text-button" onClick={onShowAll}>
              Все товары <X size={14} />
            </button>
          ) : null}
          <button
            className={'filter-toggle' + (filtersOpen ? ' selected' : '')}
            aria-expanded={filtersOpen}
            aria-controls="catalog-filters"
            onClick={() => setFiltersOpen(!filtersOpen)}
          >
            <SlidersHorizontal size={14} />
            Фильтры{filterCount ? ' · ' + filterCount : ''}
          </button>
          <label className="sort-control">
            <span className="sr-only">Сортировка</span>
            <select
              aria-label="Сортировка"
              value={sort}
              onChange={(event) => setSort(event.target.value as CatalogSort)}
            >
              <option value="featured">По умолчанию</option>
              <option value="price-asc">Сначала дешевле</option>
              <option value="price-desc">Сначала дороже</option>
            </select>
          </label>
        </div>
      </div>
      {query ? (
        <div className="catalog-query">
          <span>Поиск: «{query}»</span>
          <button className="icon-button" aria-label="Очистить поиск" onClick={() => onQuery('')}>
            <X size={15} />
          </button>
        </div>
      ) : null}
      <aside
        id="catalog-filters"
        className={'catalog-filters' + (filtersOpen ? ' is-open' : '')}
        aria-label="Фильтры товаров"
      >
        <CatalogFilters
          products={products}
          category={category}
          onCategory={onCategory}
          sizes={sizes}
          onSizes={setSizes}
          minPrice={minPrice}
          maxPrice={maxPrice}
          onMinPrice={setMinPrice}
          onMaxPrice={setMaxPrice}
          onReset={resetFilters}
        />
      </aside>
      <CatalogResults
        products={visible}
        loading={loading}
        error={error}
        favorites={favorites}
        favoritesOnly={favoritesOnly}
        onRetry={onRetry}
        onReset={resetAll}
        onFavorite={onFavorite}
        onSelect={onSelect}
      />
    </section>
  );
}
