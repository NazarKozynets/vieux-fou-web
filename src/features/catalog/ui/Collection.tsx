import { useState } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import type { Category, Product, Size } from '../../../entities/product/model/types';
import { CatalogFilters } from './CatalogFilters';
import { CatalogResults } from './CatalogResults';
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
      <div className="catalog-heading">
        <div>
          <h1 id="catalog-title">{favoritesOnly ? 'Избранное' : 'Каталог'}</h1>
          {!loading && !error ? (
            <span className="catalog-count" role="status">
              Товаров: {visible.length}
            </span>
          ) : null}
        </div>
        {favoritesOnly ? (
          <button className="text-button" onClick={onShowAll}>
            Все товары <X size={16} />
          </button>
        ) : null}
      </div>
      <div className="catalog-layout">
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
        <div className="catalog-results">
          <div className="catalog-toolbar">
            <button
              className="filter-toggle"
              aria-expanded={filtersOpen}
              aria-controls="catalog-filters"
              onClick={() => setFiltersOpen(!filtersOpen)}
            >
              <SlidersHorizontal size={17} />
              Фильтры
            </button>
            <p className="catalog-query">
              {query ? 'Поиск: «' + query + '»' : 'Все товары Vieux Fou'}
            </p>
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
        </div>
      </div>
    </section>
  );
}
