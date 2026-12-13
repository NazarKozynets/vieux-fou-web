import type { ComponentProps } from 'react';
import { Collection } from '../../features/catalog/ui/Collection';
import { OrderHistory } from '../../features/order-history/ui/OrderHistory';
import { useI18n } from '../../shared/i18n/useI18n';
import { storefrontHref, type StorefrontView } from '../../shared/lib/storefront-view';
import './storefront.css';

const sections = [
  { id: 'catalog', label: 'store.nav.catalog', title: 'store.lookbook.title' },
  { id: 'wishlist', label: 'Избранное', title: 'Избранное' },
  { id: 'orders', label: 'store.nav.orders', title: 'history.title' },
] as const;

interface Props {
  view: StorefrontView;
  onNavigate: (view: StorefrontView) => void;
  catalog: ComponentProps<typeof Collection>;
}

export function StorefrontContent({ view, onNavigate, catalog }: Props) {
  const { t } = useI18n();
  const current = sections.find((section) => section.id === view)!;
  return (
    <section id="collection" className="catalog store-container" aria-labelledby="catalog-title">
      <div className="store-intro">
        <div className="store-intro-copy">
          <h1
            id="catalog-title"
            className={view === 'catalog' ? 'store-collection-title' : undefined}
          >
            {t(current.title)}
          </h1>
          <nav className="store-sections" aria-label={t('store.sections')}>
            {sections.map((section) => (
              <a
                key={section.id}
                href={storefrontHref(section.id)}
                aria-current={view === section.id ? 'page' : undefined}
                onClick={(event) => {
                  if (
                    event.metaKey ||
                    event.ctrlKey ||
                    event.shiftKey ||
                    event.altKey ||
                    event.button !== 0
                  )
                    return;
                  event.preventDefault();
                  onNavigate(section.id);
                }}
              >
                {t(section.label)}
              </a>
            ))}
          </nav>
        </div>
      </div>
      {/* Keep catalog controls mounted so a visit to order history preserves filters. */}
      <div hidden={view === 'orders'}>
        <Collection {...catalog} showLookbook={view === 'catalog'} />
      </div>
      {view === 'orders' ? (
        <OrderHistory products={catalog.products} onCatalog={() => onNavigate('catalog')} />
      ) : null}
    </section>
  );
}
