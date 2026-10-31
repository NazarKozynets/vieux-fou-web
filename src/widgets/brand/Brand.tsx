import { useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Heart,
  Menu,
  Search,
  ShoppingBag,
} from 'lucide-react';
import type { Product } from '../../entities/product/model/types';

export function Wordmark({ className = '' }: { className?: string }) {
  return <span className={`brand-wordmark ${className}`} role="img" aria-label="VIEUX FOU" />;
}

export function Monogram({ className = '' }: { className?: string }) {
  return (
    <span className={`brand-monogram ${className}`} role="img" aria-label="Монограмма Vieux Fou" />
  );
}

export function Header({
  count,
  favorites,
  onMenu,
  onSearch,
  onCart,
  onCollection,
  onFavorites,
  onStory,
}: {
  count: number;
  favorites: number;
  onMenu: () => void;
  onSearch: () => void;
  onCart: () => void;
  onCollection: () => void;
  onFavorites: () => void;
  onStory: () => void;
}) {
  return (
    <>
      <div className="utility-bar">
        <span>UN VESTIAIRE. UN CARACTÈRE.</span>
        <span>PREMIÈRE ÉTUDE — 001</span>
        <button onClick={onStory}>
          L’ESPRIT VIEUX FOU <ArrowUpRight size={12} />
        </button>
      </div>
      <header className="atelier-header">
        <button className="icon-button mobile-menu" aria-label="Открыть меню" onClick={onMenu}>
          <Menu size={21} />
        </button>
        <nav aria-label="Главная навигация">
          <button onClick={onCollection}>
            КОЛЛЕКЦИЯ <span>01</span>
          </button>
          <a href="#atelier">АТЕЛЬЕ</a>
          <button onClick={onStory}>О БРЕНДЕ</button>
        </nav>
        <a href="#top" className="header-seal" aria-label="Vieux Fou — главная">
          <Monogram />
        </a>
        <div className="header-actions">
          <button className="icon-button" aria-label="Поиск товаров" onClick={onSearch}>
            <Search size={19} strokeWidth={1.3} />
          </button>
          <button
            className="icon-button header-heart"
            aria-label="Показать избранное"
            onClick={onFavorites}
          >
            <Heart size={19} strokeWidth={1.3} />
            {favorites ? <span className="tiny-count">{favorites}</span> : null}
          </button>
          <button
            className="atelier-bag"
            aria-label={`Открыть корзину, товаров: ${count}`}
            onClick={onCart}
          >
            <ShoppingBag size={18} strokeWidth={1.3} />
            <span>КОРЗИНА</span>
            <b>{String(count).padStart(2, '0')}</b>
          </button>
        </div>
      </header>
      <div className="masthead">
        <Wordmark />
        <div>
          <span>MAISON INDÉPENDANTE</span>
          <span>LE PREMIER GESTE.</span>
          <span>VÊTEMENTS & ÉTUDES</span>
        </div>
      </div>
    </>
  );
}

const looks = [
  {
    label: 'LA MAILLE',
    image: '/images/clo/maille-ligne-front.webp',
    detail: '/images/clo/maille-detail.webp',
    id: 'vf-knit-01',
    name: 'Maille Ligne',
    caption: 'Écru, Bordeaux & une signature.',
  },
  {
    label: 'LES ESSENTIELS',
    image: '/images/clo/tee-noir-front.webp',
    detail: '/images/clo/tee-noir-back.webp',
    id: 'vf-tee-01',
    name: 'Le Fou Tee',
    caption: 'Le noir. Le signe. L’essentiel.',
  },
];

export function Campaign({
  products,
  onSelect,
  onCollection,
}: {
  products: Product[];
  onSelect: (product: Product) => void;
  onCollection: () => void;
}) {
  const [look, setLook] = useState(0);
  const current = looks[look]!;
  const selected = products.find((product) => product.id === current.id);
  return (
    <section className="campaign" aria-labelledby="campaign-title">
      <div className="campaign-copy">
        <p className="eyebrow">
          <span className="small-rule" /> PREMIÈRE ÉTUDE
        </p>
        <h1 id="campaign-title">
          Свой
          <br />
          <i>почерк.</i>
        </h1>
        <p className="campaign-description">
          Вещи, с которых начинается Vieux Fou.
          <br />
          Четыре образца. Один характер.
        </p>
        <button className="editorial-link" onClick={onCollection}>
          ИССЛЕДОВАТЬ КОЛЛЕКЦИЮ <ArrowUpRight size={20} strokeWidth={1.2} />
        </button>
        <div className="campaign-edition">
          <span>ÉDITION</span>
          <strong>001</strong>
          <span>LE PREMIER GESTE</span>
        </div>
      </div>
      <div className={`campaign-visual ${look === 1 ? 'is-tee' : ''}`}>
        <img
          key={current.image}
          src={current.image}
          alt={`${current.name} — авторский образец Vieux Fou`}
          fetchPriority="high"
        />
        <span className="image-topline">{current.caption}</span>
        <span className="image-side-label">VIEUX FOU — COLLECTION D’ÉTUDES</span>
        <button
          className="campaign-piece"
          onClick={() => {
            if (selected) onSelect(selected);
          }}
          disabled={!selected}
        >
          <span>
            <small>LA PIÈCE / {String(look + 1).padStart(2, '0')}</small>
            <strong>{current.name}</strong>
          </span>
          <ArrowUpRight size={24} strokeWidth={1.1} />
        </button>
      </div>
      <aside className="campaign-study">
        <div className={`study-image ${look === 1 ? 'is-tee' : ''}`}>
          <img
            src={current.detail}
            alt={
              look === 0
                ? 'Деталь бордовой монограммы на молочном свитере'
                : 'Подпись Vieux Fou на спине футболки'
            }
          />
          <span>LE DÉTAIL</span>
        </div>
        <p>
          Характер виден
          <br />
          <i>в деталях.</i>
        </p>
        <div className="look-switch" role="group" aria-label="Выбрать образ">
          {looks.map((item, index) => (
            <button
              key={item.id}
              className={look === index ? 'active' : ''}
              aria-pressed={look === index}
              onClick={() => setLook(index)}
            >
              <span>0{index + 1}</span>
              {item.label}
              <ArrowRight size={14} />
            </button>
          ))}
        </div>
        <a className="scroll-note" href="#collection">
          ЛИСТАЙ НИЖЕ <ArrowDown size={19} strokeWidth={1.2} />
        </a>
      </aside>
    </section>
  );
}

export function Atelier({ onStory }: { onStory: () => void }) {
  return (
    <section id="atelier" className="atelier-story" aria-labelledby="atelier-title">
      <div className="atelier-title-row">
        <p className="eyebrow">L’ATELIER VIEUX FOU</p>
        <span>NOTE 001 / LE SIGNE</span>
      </div>
      <div className="atelier-story-grid">
        <div className="atelier-text">
          <h2 id="atelier-title">
            Le détail
            <br />
            fait le
            <br />
            <i>caractère.</i>
          </h2>
          <div>
            <span className="small-rule" />
            <p>
              Молочный оттенок. Бордовая линия.
              <br />
              Монограмма, которую узнаёшь без слов.
            </p>
            <p>
              Vieux Fou начинается с простых форм и точных акцентов. От первого эскиза до вещи,
              которую хочется носить каждый день.
            </p>
            <button className="editorial-link" onClick={onStory}>
              ЗНАКОМСТВО С БРЕНДОМ <ArrowUpRight size={19} />
            </button>
          </div>
        </div>
        <div className="atelier-diptych">
          <figure className="detail-study">
            <img
              src="/images/clo/maille-detail.webp"
              alt="Бордовая монограмма Vieux Fou крупным планом"
              loading="lazy"
            />
            <figcaption>01 — LE MONOGRAMME</figcaption>
          </figure>
          <figure className="wordmark-study">
            <img
              src="/images/clo/maille-wordmark.webp"
              alt="Надпись Vieux Fou и бордовая горловина свитера"
              loading="lazy"
            />
            <figcaption>02 — LA SIGNATURE</figcaption>
          </figure>
        </div>
      </div>
      <div className="atelier-bottom">
        <Monogram />
        <p>
          « Un peu fou.
          <br />
          <i>Entièrement soi. »</i>
        </p>
        <span>
          Немного безумный.
          <br />
          Полностью собой.
        </span>
      </div>
    </section>
  );
}

export type Info = 'story' | 'delivery' | 'contact' | 'privacy' | null;

export function Footer({
  onCollection,
  onInfo,
}: {
  onCollection: () => void;
  onInfo: (info: Info) => void;
}) {
  return (
    <footer className="atelier-footer">
      <div className="footer-grid">
        <div className="footer-statement">
          <Monogram />
          <p>
            Свой почерк.
            <br />
            <i>В каждой детали.</i>
          </p>
        </div>
        <div>
          <span className="eyebrow">LA MAISON</span>
          <button onClick={onCollection}>
            Коллекция <ArrowUpRight size={13} />
          </button>
          <a href="#atelier">
            Ателье <ArrowUpRight size={13} />
          </a>
          <button onClick={() => onInfo('story')}>
            О Vieux Fou <ArrowUpRight size={13} />
          </button>
        </div>
        <div>
          <span className="eyebrow">INFORMATIONS</span>
          <button onClick={() => onInfo('delivery')}>
            Доставка и возврат <ArrowUpRight size={13} />
          </button>
          <button onClick={() => onInfo('contact')}>
            Контакты <ArrowUpRight size={13} />
          </button>
          <button onClick={() => onInfo('privacy')}>
            Конфиденциальность <ArrowUpRight size={13} />
          </button>
        </div>
        <div className="footer-note">
          <span className="eyebrow">PREMIÈRE ÉTUDE</span>
          <p>
            Первая глава.
            <br />
            Продолжение следует.
          </p>
          <span>VIEUX FOU / 001</span>
        </div>
      </div>
      <Wordmark className="footer-wordmark" />
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} VIEUX FOU</span>
        <span>UN VESTIAIRE. UN CARACTÈRE.</span>
        <a href="#top">
          НАВЕРХ <ArrowUpRight size={12} />
        </a>
      </div>
    </footer>
  );
}
