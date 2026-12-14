import { useI18n } from '../../../shared/i18n/useI18n';
import { BrandIcon } from '../../../shared/ui/BrandIcon';
import type { Category, Product, Size } from '../../../entities/product/model/types';
import type { CatalogCategory } from '../../../entities/product/model/categories';

interface Props {
  query: string;
  onQuery: (query: string) => void;
  categories: readonly CatalogCategory[];
  products: Product[];
  category: 'all' | Category;
  onCategory: (category: 'all' | Category) => void;
  sizes: Size[];
  onSizes: (sizes: Size[]) => void;
  minPrice: string;
  maxPrice: string;
  onMinPrice: (value: string) => void;
  onMaxPrice: (value: string) => void;
  onReset: () => void;
}

export function CatalogFilters({
  products,
  query,
  onQuery,
  categories,
  category,
  onCategory,
  sizes,
  onSizes,
  minPrice,
  maxPrice,
  onMinPrice,
  onMaxPrice,
  onReset,
}: Props) {
  const { t } = useI18n();
  return (
    <>
      <label className="catalog-search-field field">
        <span>{t('catalog.search')}</span>
        <input type="search" value={query} onChange={(event) => onQuery(event.target.value)} />
      </label>
      <fieldset>
        <legend>{t('Категория')}</legend>
        <div className="filter-categories">
          {categories.map((item) => (
            <button
              key={item.id}
              type="button"
              className={category === item.id ? 'selected' : ''}
              aria-pressed={category === item.id}
              onClick={() => onCategory(item.id)}
            >
              <span>{t(item.label)}</span>
              <span>
                {
                  products.filter((product) => item.id === 'all' || product.category === item.id)
                    .length
                }
              </span>
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>{t('Цена, ₴')}</legend>
        <div className="price-inputs">
          <label>
            <span>{t('От')}</span>
            <input
              type="number"
              min="0"
              step="100"
              aria-label={t('Цена от')}
              placeholder="0"
              value={minPrice}
              onChange={(event) => onMinPrice(event.target.value)}
            />
          </label>
          <label>
            <span>{t('До')}</span>
            <input
              type="number"
              min="0"
              step="100"
              aria-label={t('Цена до')}
              placeholder={t('Любая')}
              value={maxPrice}
              onChange={(event) => onMaxPrice(event.target.value)}
            />
          </label>
        </div>
      </fieldset>
      <fieldset>
        <legend>{t('Размер')}</legend>
        <div className="filter-sizes">
          {(['XS', 'S', 'M', 'L', 'XL'] as Size[]).map((size) => (
            <label key={size}>
              <input
                type="checkbox"
                checked={sizes.includes(size)}
                onChange={(event) =>
                  onSizes(
                    event.target.checked
                      ? [...sizes, size]
                      : sizes.filter((current) => current !== size),
                  )
                }
              />
              <span className="filter-size-chip">
                {size}
                <BrandIcon name="check" size={14} />
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <button type="button" className="filter-reset" onClick={onReset}>
        {t('Сбросить фильтры')}
      </button>
    </>
  );
}
