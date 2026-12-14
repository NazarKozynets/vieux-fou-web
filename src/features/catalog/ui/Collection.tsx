import { Dropdown } from '../../../shared/ui/Dropdown';
import './catalog-gallery.css';
import './collection-campaign.css';
import './campaign-panorama.css';
import './catalog-controls.css';
import { BrandIcon } from '../../../shared/ui/BrandIcon';
import { useI18n } from '../../../shared/i18n/useI18n';
import { useRef, useState } from 'react';
import type { Category, Product, Size } from '../../../entities/product/model/types';
import { CatalogFilters } from './CatalogFilters';
import { CatalogResults } from './CatalogResults';
import { CategoryRail } from './CategoryRail';
import { CollectionScene } from './CollectionScene';
import { campaignLookFor } from '../model/campaign';
import { filterProducts, type CatalogSort } from '../model/filter-products';
import { getAvailableCategories } from '../../../entities/product/model/available-categories';
import { groupByModel, modelKey } from '../../../entities/product/model/variants';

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
  showCampaign?: boolean;
  motionEnabled?: boolean;
  onShowAll: () => void;
  onFavorite: (product: Product) => void;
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
  showCampaign = false,
  motionEnabled,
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
  const [view, setView] = useState<'cards' | 'scene'>('scene');
  const sceneView = showCampaign && view === 'scene';
  const cardsButton = useRef<HTMLButtonElement>(null);
  const availableCategories = getAvailableCategories(products);
  const effectiveCategory = availableCategories.some((item) => item.id === category)
    ? category
    : 'all';
  const models = groupByModel(products);
  const favoriteColors = new Map<string, Product>();
  for (const product of products) {
    if (favorites.has(product.id) && !favoriteColors.has(modelKey(product))) {
      favoriteColors.set(modelKey(product), product);
    }
  }
  const matchingColors = filterProducts(
    products,
    {
      category: effectiveCategory,
      query,
      sizes,
      minPrice,
      maxPrice,
      favorites,
      favoritesOnly: false,
    },
    sort,
    locale,
  );
  const visible = [...groupByModel(matchingColors).entries()].flatMap(([key, colors]) => {
    const favorite = favoriteColors.get(key);
    if (favoritesOnly && !favorite) return [];
    return [
      {
        product: colors.find((color) => favoritesOnly && color.id === favorite?.id) ?? colors[0],
        colors: models.get(key)!.length,
        favorite: Boolean(favorite),
      },
    ];
  });
  if (favoritesOnly && sort !== 'featured') {
    const direction = sort === 'price-asc' ? 1 : -1;
    visible.sort((a, b) => direction * (a.product.price - b.product.price));
  }
  const filterCount = sizes.length + Number(minPrice !== '') + Number(maxPrice !== '');
  const showEditorial =
    !favoritesOnly &&
    effectiveCategory === 'all' &&
    !query.trim() &&
    !filterCount &&
    sort === 'featured';
  if (showCampaign && showEditorial) {
    visible.sort(
      (a, b) =>
        Number(Boolean(campaignLookFor(b.product.id))) -
        Number(Boolean(campaignLookFor(a.product.id))),
    );
  }
  function showCards() {
    setView('cards');
    cardsButton.current?.focus();
  }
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
    <>
      <div
        id="catalog-products"
        className={
          'catalog-heading' +
          (showCampaign ? ' catalog-heading--campaign' : '') +
          (sceneView ? ' catalog-heading--scene' : '')
        }
      >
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
              type="button"
              className={'filter-toggle' + (filtersOpen ? ' selected' : '')}
              aria-expanded={filtersOpen}
              aria-controls="catalog-filters"
              onClick={() => setFiltersOpen(!filtersOpen)}
            >
              <BrandIcon name="filters" size={16} />
              {t('Фильтры')}
              {filterCount ? ' · ' + filterCount : ''}
            </button>
            {!sceneView && (
              <Dropdown<CatalogSort>
                className="sort-control"
                label={t('Сортировка')}
                value={sort}
                onChange={setSort}
                align="end"
                minWidth={240}
                options={[
                  { value: 'featured', label: t('По умолчанию') },
                  { value: 'price-asc', label: t('Сначала дешевле') },
                  { value: 'price-desc', label: t('Сначала дороже') },
                ]}
              />
            )}
          </div>
        </div>
        {showCampaign && (
          <div className="campaign-view-control" role="group" aria-label={t('store.lookbook.view')}>
            <button
              ref={cardsButton}
              type="button"
              aria-pressed={view === 'cards'}
              onClick={() => setView('cards')}
            >
              {t('store.lookbook.view.cards')}
            </button>
            <button type="button" aria-pressed={view === 'scene'} onClick={() => setView('scene')}>
              {t('store.lookbook.view.scene')}
            </button>
          </div>
        )}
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
        showDetails={!showCampaign && showEditorial}
        campaign={showCampaign}
        scene={
          sceneView ? (
            <CollectionScene
              products={matchingColors}
              modelCount={visible.length}
              motionEnabled={motionEnabled}
              onSelect={onSelect}
              onShowCards={showCards}
            />
          ) : undefined
        }
        models={visible}
        loading={loading}
        error={error}
        hasFavorites={favoriteColors.size > 0}
        favoritesOnly={favoritesOnly}
        onRetry={onRetry}
        onReset={resetAll}
        onFavorite={onFavorite}
        onSelect={onSelect}
      />
    </>
  );
}
