import { ChevronRight, Heart } from 'lucide-react';
import type { Product } from '../model/types';
import { categories } from '../model/categories';
import { money } from '../../../shared/lib/money';

interface Props {
  product: Product;
  priority?: boolean;
  favorite: boolean;
  onFavorite: () => void;
  onOpen: () => void;
}
export function ProductCard({ product, priority = false, favorite, onFavorite, onOpen }: Props) {
  const category = categories.find((item) => item.id === product.category)?.label ?? 'Одежда';
  return (
    <article className="product-card">
      <div className="product-card-top">
        <p className="product-category">{category}</p>
        <h3>
          <button className="product-title" onClick={onOpen}>
            {product.name}
          </button>
        </h3>
        <p className="product-color">{product.color}</p>
      </div>
      <div className="product-image-wrap">
        <button
          className="product-image-button"
          onClick={onOpen}
          aria-label={'Открыть ' + product.name}
        >
          <img
            src={product.image}
            alt={product.name}
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : 'auto'}
            width="1080"
            height="1440"
          />
          {product.images?.[1] ? (
            <img
              className="product-back-image"
              src={product.images[1]}
              alt=""
              loading="lazy"
              width="1080"
              height="1440"
            />
          ) : null}
        </button>
        <button
          className={'icon-button favorite' + (favorite ? ' is-favorite' : '')}
          onClick={onFavorite}
          aria-label={(favorite ? 'Убрать из избранного: ' : 'В избранное: ') + product.name}
          aria-pressed={favorite}
        >
          <Heart size={19} fill={favorite ? 'currentColor' : 'none'} strokeWidth={1.5} />
        </button>
      </div>
      <div className="product-card-bottom">
        <p className="product-price">{money(product.price)}</p>
        <button className="product-buy" onClick={onOpen}>
          Выбрать размер <ChevronRight size={14} />
        </button>
      </div>
      <p className="product-sizes">{product.sizes.join(' · ')}</p>
    </article>
  );
}
