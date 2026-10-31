import { ArrowUpRight, Heart } from 'lucide-react';
import type { Category } from '../../entities/product/model/types';
import { categories } from '../../entities/product/model/categories';
import { Modal } from '../../shared/ui/Modal';
import { Monogram, Wordmark } from './Brand';

export function MobileMenu({
  favorites,
  onClose,
  onCollection,
  onFavorites,
  onStory,
}: {
  favorites: number;
  onClose: () => void;
  onCollection: (category?: 'all' | Category) => void;
  onFavorites: () => void;
  onStory: () => void;
}) {
  return (
    <Modal title="Меню" className="drawer mobile-drawer" onClose={onClose}>
      <Monogram />
      <Wordmark />
      <nav aria-label="Мобильная навигация">
        <button onClick={() => onCollection()}>
          КОЛЛЕКЦИЯ <ArrowUpRight />
        </button>
        {categories.slice(1).map((category) => (
          <button key={category.id} onClick={() => onCollection(category.id)}>
            {category.label} <ArrowUpRight size={19} />
          </button>
        ))}
        <a href="#atelier" onClick={onClose}>
          АТЕЛЬЕ <ArrowUpRight />
        </a>
        <button onClick={onStory}>
          О БРЕНДЕ <ArrowUpRight />
        </button>
        <button onClick={onFavorites}>
          ИЗБРАННОЕ ({favorites}) <Heart size={20} />
        </button>
      </nav>
      <p>UN VESTIAIRE. UN CARACTÈRE.</p>
    </Modal>
  );
}
