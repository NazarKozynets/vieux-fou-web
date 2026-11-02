import { BrandIcon } from '../../../shared/ui/BrandIcon';
import { useI18n } from '../../../shared/i18n/useI18n';
import { useState } from 'react';
import type { Category, Product, Size } from '../../../entities/product/model/types';
import { CatalogFilters } from './CatalogFilters';
import { CatalogResults } from './CatalogResults';
import { CategoryRail } from './CategoryRail';
import { CollectionIntro } from './CollectionIntro';
import { filterProducts, type CatalogSort } from '../model/filter-products';
import { getAvailableCategories } from '../../../entities/product/model/available-categories';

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
  const { t, locale } = useI18n();
  const [sort, setSort] = useState<CatalogSort>('featured');
  const [sizes, setSizes] = useState<Size[]>([]);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const availableCategories = getAvailableCategories(products);
  const effectiveCategory = availableCategories.some((item) => item.id === category)
    ? category
    : 'all';
  const visible = filterProducts(
    products,
    { category: effectiveCategory, query, sizes, minPrice, maxPrice, favorites, favoritesOnly },
    sort,
    locale,
  );
  const filterCount = sizes.length + Number(minPrice !== '') + Number(maxPrice !== '');
  function resetFilters() {
    onQuery('');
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
      <CollectionIntro favoritesOnly={favoritesOnly} />
      <div id="catalog-products" className="catalog-heading">
        <CategoryRail
          categories={availableCategories}
          category={effectiveCategory}
          favoritesOnly={favoritesOnly}
          onCategory={onCategory}
        />
        <div className="catalog-tools">
          {!loading && !error ? (
            <span className="catalog-count" role="status">
              {t('Товаров:')} {visible.length}
            </span>
          ) : null}
          <div className="catalog-controls">
            <button
              className={'filter-toggle' + (filtersOpen ? ' selected' : '')}
              aria-expanded={filtersOpen}
              aria-controls="catalog-filters"
              onClick={() => setFiltersOpen(!filtersOpen)}
            >
              <BrandIcon name="filters" size={16} />
              {t('Фильтры')}
              {filterCount ? ' · ' + filterCount : ''}
            </button>
            <label className="sort-control">
              <span className="sr-only">{t('Сортировка')}</span>
              <select
                aria-label={t('Сортировка')}
                value={sort}
                onChange={(event) => setSort(event.target.value as CatalogSort)}
              >
                <option value="featured">{t('По умолчанию')}</option>
                <option value="price-asc">{t('Сначала дешевле')}</option>
                <option value="price-desc">{t('Сначала дороже')}</option>
              </select>
            </label>
          </div>
        </div>
      </div>
      {query ? (
        <div className="catalog-query">
          <span>{t('Поиск: {0}', { 0: query })}</span>
          <button
            className="icon-button"
            aria-label={t('Очистить поиск')}
            onClick={() => onQuery('')}
          >
            <BrandIcon name="close" size={15} />
          </button>
        </div>
      ) : null}
      <aside
        id="catalog-filters"
        className={'catalog-filters' + (filtersOpen ? ' is-open' : '')}
        aria-label={t('Фильтры товаров')}
      >
        <CatalogFilters
          categories={availableCategories}
          query={query}
          onQuery={onQuery}
          products={products}
          category={effectiveCategory}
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
