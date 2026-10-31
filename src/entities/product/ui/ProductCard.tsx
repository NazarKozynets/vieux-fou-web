import { Heart } from 'lucide-react';
import type { Product } from '../model/types';
import { money } from '../../../shared/lib/money';

interface Props {
  product: Product;
  priority?: boolean;
  favorite: boolean;
  onFavorite: () => void;
  onOpen: () => void;
}
export function ProductCard({ product, priority = false, favorite, onFavorite, onOpen }: Props) {
  return (
    <article className="product-card">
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
          <Heart size={20} fill={favorite ? 'currentColor' : 'none'} />
        </button>
      </div>
      <p className="product-price">{money(product.price)}</p>
      <button className="product-title" onClick={onOpen}>
        {product.name}
      </button>
      <p className="product-color">{product.color}</p>
      <p className="product-sizes">{product.sizes.join(' · ')}</p>
      <button className="product-buy" onClick={onOpen}>
        Выбрать размер
      </button>
    </article>
  );
}
