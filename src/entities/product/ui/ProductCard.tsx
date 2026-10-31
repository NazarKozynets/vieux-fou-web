import { ArrowUpRight, Heart, Plus } from 'lucide-react';
import type { Product } from '../model/types';
import { money } from '../../../shared/lib/money';

interface Props {
  product: Product;
  index?: number;
  favorite: boolean;
  onFavorite: () => void;
  onOpen: () => void;
}

export function ProductCard({ product, index = 1, favorite, onFavorite, onOpen }: Props) {
  return (
    <article className="product-card">
      <div className="piece-number">
        <span>N° {String(index).padStart(2, '0')}</span>
        <span>{product.category === 'knit' ? 'LA MAILLE' : 'LES ESSENTIELS'}</span>
      </div>
      <div className="product-image-wrap">
        <button
          className="product-image-button"
          onClick={onOpen}
          aria-label={`Открыть ${product.name}`}
        >
          <img
            src={product.image}
            alt={`${product.name} — ${product.color}`}
            loading="lazy"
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
        {product.tag ? <span className="product-tag">{product.tag}</span> : null}
        <button
          className={`icon-button favorite ${favorite ? 'is-favorite' : ''}`}
          onClick={onFavorite}
          aria-label={`${favorite ? 'Убрать из избранного' : 'В избранное'}: ${product.name}`}
          aria-pressed={favorite}
        >
          <Heart size={19} fill={favorite ? 'currentColor' : 'none'} strokeWidth={1.4} />
        </button>
        <button className="quick-add" onClick={onOpen}>
          <span>ВЫБРАТЬ РАЗМЕР</span>
          <Plus size={17} />
        </button>
      </div>
      <button className="product-title" onClick={onOpen}>
        <span>{product.name}</span>
        <ArrowUpRight size={17} />
      </button>
      <div className="product-meta">
        <span>{product.color}</span>
        <span>{money(product.price)}</span>
      </div>
      <div className="swatch-row">
        <span className="color-swatch" style={{ backgroundColor: product.colorHex }} />
        <span>PREMIÈRE ÉTUDE</span>
      </div>
    </article>
  );
}
