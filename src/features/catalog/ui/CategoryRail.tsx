import { Shirt } from 'lucide-react';
import { categories } from '../../../entities/product/model/categories';
import type { Category, Product } from '../../../entities/product/model/types';

export function CategoryRail({
  products,
  category,
  favoritesOnly,
  onCategory,
}: {
  products: Product[];
  category: 'all' | Category;
  favoritesOnly: boolean;
  onCategory: (category: 'all' | Category) => void;
}) {
  return (
    <div className="category-rail" role="group" aria-label="Выбрать категорию">
      {categories.map((item) => {
        const image =
          item.id === 'all'
            ? '/brand/monogram.svg'
            : products.find((product) => product.category === item.id)?.image;
        const selected = !favoritesOnly && category === item.id;
        return (
          <button
            key={item.id}
            className={'category-tile' + (selected ? ' selected' : '')}
            aria-pressed={selected}
            onClick={() => onCategory(item.id)}
          >
            <span className={'category-art' + (item.id === 'all' ? ' is-brand' : '')}>
              {image ? (
                <img src={image} alt="" width="96" height="96" />
              ) : (
                <Shirt size={40} strokeWidth={1.2} />
              )}
            </span>
            <span>{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}
