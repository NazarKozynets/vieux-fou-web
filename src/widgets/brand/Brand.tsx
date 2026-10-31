import { ChevronRight, Heart, ShoppingBag } from 'lucide-react';
import type { Category } from '../../entities/product/model/types';
import type { StoreConfig } from '../../shared/api/types';
import { money } from '../../shared/lib/money';
import { HeaderSearch } from './HeaderSearch';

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
  config: StoreConfig | null;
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
  config,
  query,
  onQuery,
  onCart,
  onCollection,
  onFavorites,
  onInfo,
}: HeaderProps) {
  return (
    <>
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
          <nav className="store-nav" aria-label="Категории товаров">
            <button onClick={() => onCollection()}>Магазин</button>
            <button onClick={() => onCollection('tees')}>Футболки</button>
            <button onClick={() => onCollection('knit')}>Свитеры</button>
            <button className="nav-secondary" onClick={() => onInfo('story')}>
              О магазине
            </button>
            <button className="nav-secondary" onClick={() => onInfo('delivery')}>
              Доставка
            </button>
          </nav>
          <div className="header-actions">
            <HeaderSearch query={query} onQuery={onQuery} onSearch={() => onCollection()} />
            <button className="header-action" aria-label="Показать избранное" onClick={onFavorites}>
              <Heart size={17} strokeWidth={1.5} />
              {favorites ? <b>{favorites}</b> : null}
            </button>
            <button
              className="header-action"
              aria-label={'Открыть корзину, товаров: ' + count}
              onClick={onCart}
            >
              <ShoppingBag size={17} strokeWidth={1.5} />
              {count ? <b>{count}</b> : null}
            </button>
          </div>
        </div>
      </header>
      <div className="store-delivery-strip">
        <p>
          {config ? (
            <>Бесплатная доставка заказов от {money(config.freeShippingFrom)}.</>
          ) : (
            'Футболки и свитеры Vieux Fou.'
          )}
          <button onClick={() => onInfo('delivery')}>
            Подробнее <ChevronRight size={13} />
          </button>
        </p>
      </div>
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
