import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Search, X } from 'lucide-react';
import type { Product } from '../../../entities/product/model/types';
import { categories } from '../../../entities/product/model/categories';
import { money } from '../../../shared/lib/money';
import { Modal } from '../../../shared/ui/Modal';

const categoryLabels = new Map(categories.map((category) => [category.id, category.label]));

export function SearchDialog({
  products,
  onClose,
  onSelect,
}: {
  products: Product[];
  onClose: () => void;
  onSelect: (product: Product) => void;
}) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    inputRef.current?.focus();
  }, []);
  const results = products.filter((product) =>
    `${product.name} ${product.color} ${product.description} ${categoryLabels.get(product.category)}`
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  return (
    <Modal title="Поиск товаров" className="search-modal" onClose={onClose}>
      <p className="eyebrow">LE VESTIAIRE VIEUX FOU</p>
      <h2>
        Найди <i>своё.</i>
      </h2>
      <div className="search-input">
        <Search size={23} strokeWidth={1.2} />
        <input
          ref={inputRef}
          aria-label="Название или категория товара"
          placeholder="Футболка, свитер, монограмма…"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        {query ? (
          <button className="icon-button" aria-label="Очистить поиск" onClick={() => setQuery('')}>
            <X size={17} />
          </button>
        ) : null}
      </div>
      <p className="search-count">
        {query.trim() ? `НАЙДЕНО: ${results.length}` : 'ВСЯ КОЛЛЕКЦИЯ'}
      </p>
      <div className="search-results">
        {results.map((product) => (
          <button key={product.id} onClick={() => onSelect(product)}>
            <img src={product.image} alt="" />
            <span>
              <strong>{product.name}</strong>
              <small>{product.color}</small>
              <span>{money(product.price)}</span>
            </span>
            <ArrowUpRight size={21} />
          </button>
        ))}
        {!results.length ? <p>Пока ничего. Попробуй другое название.</p> : null}
      </div>
    </Modal>
  );
}
