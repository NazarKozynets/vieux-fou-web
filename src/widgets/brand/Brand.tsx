import { Heart, Search, ShoppingBag } from 'lucide-react';
import type { Category } from '../../entities/product/model/types';

export function Wordmark({ className = '' }: { className?: string }) {
  return <span className={'brand-wordmark ' + className} role="img" aria-label="VIEUX FOU" />;
}
export function Monogram() {
  return <span className="brand-monogram" role="img" aria-label="Монограмма Vieux Fou" />;
}
export type Info = 'story' | 'delivery' | 'contact' | 'privacy' | null;

interface HeaderProps {
  count: number;
  favorites: number;
  query: string;
  onQuery: (query: string) => void;
  onCart: () => void;
  onCollection: (category?: 'all' | Category) => void;
  onFavorites: () => void;
  onInfo: (info: Info) => void;
}
export function Header({
  count,
  favorites,
  query,
  onQuery,
  onCart,
  onCollection,
  onFavorites,
  onInfo,
}: HeaderProps) {
  return (
    <>
      <div className="store-topline">
        <div className="store-container">
          <span>Магазин одежды Vieux Fou</span>
          <button onClick={() => onInfo('delivery')}>Доставка и возврат</button>
        </div>
      </div>
      <header className="store-header">
        <div className="store-container header-main">
          <a
            href="#top"
            className="header-logo"
            aria-label="Vieux Fou — главная"
            onClick={() => {
              onQuery('');
              onCollection();
            }}
          >
            <Wordmark />
          </a>
          <form
            className="header-search"
            role="search"
            onSubmit={(event) => {
              event.preventDefault();
              onCollection();
            }}
          >
            <Search size={20} />
            <label className="sr-only" htmlFor="catalog-search">
              Поиск по каталогу
            </label>
            <input
              id="catalog-search"
              type="search"
              placeholder="Найти товар"
              value={query}
              onChange={(event) => onQuery(event.target.value)}
            />
            <button type="submit">Найти</button>
          </form>
          <div className="header-actions">
            <button className="header-action" aria-label="Показать избранное" onClick={onFavorites}>
              <Heart size={22} />
              <span>Избранное</span>
              {favorites ? <b>{favorites}</b> : null}
            </button>
            <button
              className="header-action"
              aria-label={'Открыть корзину, товаров: ' + count}
              onClick={onCart}
            >
              <ShoppingBag size={22} />
              <span>Корзина</span>
              {count ? <b>{count}</b> : null}
            </button>
          </div>
        </div>
        <nav className="store-container store-nav" aria-label="Категории товаров">
          <button onClick={() => onCollection()}>Все товары</button>
          <button onClick={() => onCollection('tees')}>Футболки</button>
          <button onClick={() => onCollection('knit')}>Свитеры</button>
          <button className="nav-about" onClick={() => onInfo('story')}>
            О магазине
          </button>
        </nav>
      </header>
    </>
  );
}
export function Footer({ onInfo }: { onInfo: (info: Info) => void }) {
  return (
    <footer className="store-footer">
      <div className="store-container footer-main">
        <div className="footer-brand">
          <Monogram />
          <span>© {new Date().getFullYear()} Vieux Fou</span>
        </div>
        <nav aria-label="Информация о магазине">
          <button onClick={() => onInfo('delivery')}>Доставка и возврат</button>
          <button onClick={() => onInfo('contact')}>Контакты</button>
          <button onClick={() => onInfo('privacy')}>Конфиденциальность</button>
        </nav>
      </div>
    </footer>
  );
}
