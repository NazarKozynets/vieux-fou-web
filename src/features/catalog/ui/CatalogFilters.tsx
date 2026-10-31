import type { Category, Product, Size } from '../../../entities/product/model/types';
import { categories } from '../../../entities/product/model/categories';

interface Props {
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
  return (
    <>
      <fieldset>
        <legend>Категория</legend>
        <div className="filter-categories">
          {categories.map((item) => (
            <button
              key={item.id}
              className={category === item.id ? 'selected' : ''}
              aria-pressed={category === item.id}
              onClick={() => onCategory(item.id)}
            >
              <span>{item.label}</span>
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
        <legend>Цена, ₴</legend>
        <div className="price-inputs">
          <label>
            <span>От</span>
            <input
              type="number"
              min="0"
              step="100"
              aria-label="Цена от"
              placeholder="0"
              value={minPrice}
              onChange={(event) => onMinPrice(event.target.value)}
            />
          </label>
          <label>
            <span>До</span>
            <input
              type="number"
              min="0"
              step="100"
              aria-label="Цена до"
              placeholder="Любая"
              value={maxPrice}
              onChange={(event) => onMaxPrice(event.target.value)}
            />
          </label>
        </div>
      </fieldset>
      <fieldset>
        <legend>Размер</legend>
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
              <span>{size}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <button className="filter-reset" onClick={onReset}>
        Сбросить фильтры
      </button>
    </>
  );
}
