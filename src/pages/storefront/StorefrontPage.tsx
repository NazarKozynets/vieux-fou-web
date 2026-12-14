import { BrandIcon } from '../../shared/ui/BrandIcon';
import { useI18n } from '../../shared/i18n/useI18n';
import { useEffect, useRef, useState, type MouseEvent } from 'react';
import type { Category, Product, Size } from '../../entities/product/model/types';
import { addItem, setQuantity } from '../../features/cart/model/cart';
import { useCart } from '../../features/cart/model/useCart';
import { useFavorites } from '../../features/favorites/model/useFavorites';
import { groupByModel, modelKey } from '../../entities/product/model/variants';
import { ProductDetail } from '../../entities/product/ui/ProductDetail';
import { Cart } from '../../widgets/cart/Cart';
import { Footer, Header, type Info } from '../../widgets/brand/Brand';
import { InfoDialog } from '../../widgets/brand/InfoDialog';
import { StorefrontContent } from '../../widgets/storefront/StorefrontContent';
import {
  isPrivacyPath,
  privacyHref,
  readStorefrontView,
  storefrontHref,
  type StorefrontView,
} from '../../shared/lib/storefront-view';
import { readCheckout } from '../../features/checkout/model/session';
import { confirmsSelection } from '../../features/checkout/api/orders';
import { rememberOrder } from '../../entities/order/model/order-history';
import { Newsletter } from '../../features/newsletter/ui/Newsletter';
import { useMotionPreference } from '../../widgets/brand-motion/useMotionPreference';
import { BrandMotion } from '../../widgets/brand-motion/BrandMotion';
import { RequestLoader } from '../../shared/ui/RequestLoader';
import { PrivacyPage } from './PrivacyPage';
import { useCatalog } from './useCatalog';

function followPageLink(event: MouseEvent<HTMLAnchorElement>, navigate: () => void) {
  if (
    event.defaultPrevented ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    event.button !== 0
  )
    return;
  event.preventDefault();
  navigate();
}

export function StorefrontPage() {
  const { t } = useI18n();
  const { enabled: motionEnabled, setEnabled: setMotionEnabled } = useMotionPreference();
  const [selection, setSelection] = useState<{ productId: string; model: string } | null>(null);
  const {
    products,
    config,
    loading,
    error: loadError,
    retryLoad,
    refreshCatalog,
  } = useCatalog((snapshot) => {
    setSelection((current) => {
      if (!current) return null;
      const product =
        snapshot.find(({ id }) => id === current.productId) ??
        snapshot.find((product) => modelKey(product) === current.model);
      if (!product) return null;
      const model = modelKey(product);
      return product.id === current.productId && model === current.model
        ? current
        : { productId: product.id, model };
    });
  });
  const [category, setCategory] = useState<'all' | Category>('all');
  const [query, setQuery] = useState('');
  const { favorites, toggleFavorite } = useFavorites();
  const [view, setView] = useState<StorefrontView>(readStorefrontView);
  const [privacy, setPrivacy] = useState(() => isPrivacyPath(window.location.pathname));
  const privacyOpener = useRef<HTMLAnchorElement | null>(null);
  const { cart, setCart } = useCart();
  const [cartOpen, setCartOpen] = useState(
    () =>
      !isPrivacyPath(window.location.pathname) &&
      new URLSearchParams(window.location.search).get('payment') === 'return',
  );
  const [info, setInfo] = useState<Info>(null);
  const [toast, setToast] = useState<{ name: string; size: Size } | null>(null);
  const models = groupByModel(products);
  const selected = products.find((product) => product.id === selection?.productId);
  const favoriteIds = new Set(favorites);
  const favoriteCount = [...models.values()].filter((colors) =>
    colors.some(({ id }) => favoriteIds.has(id)),
  ).length;

  useEffect(() => {
    const saved = readCheckout();
    if (saved) rememberOrder(saved.receipt);
    const restoreView = () => {
      const nextPrivacy = isPrivacyPath(window.location.pathname);
      setView(readStorefrontView());
      setPrivacy(nextPrivacy);
      if (nextPrivacy) {
        setSelection(null);
        setCartOpen(false);
        setInfo(null);
        setToast(null);
      }
    };
    window.addEventListener('popstate', restoreView);
    return () => window.removeEventListener('popstate', restoreView);
  }, []);

  useEffect(() => {
    if (!privacy && privacyOpener.current) {
      privacyOpener.current.focus({ preventScroll: true });
      privacyOpener.current = null;
    }
  }, [privacy]);

  useEffect(() => {
    if (!toast) return;
    const timeout = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timeout);
  }, [toast]);

  function goToCollection(nextCategory: 'all' | Category = 'all', onlyFavorites = false) {
    setCategory(nextCategory);
    changeView(onlyFavorites ? 'wishlist' : 'catalog');
    scrollToStorefront(onlyFavorites ? 'collection' : 'catalog-products');
  }
  function changeView(next: StorefrontView) {
    privacyOpener.current = null;
    setPrivacy(false);
    setView(next);
    const href = storefrontHref(next);
    if (href !== `${window.location.pathname}${window.location.search}${window.location.hash}`) {
      window.history.pushState(null, '', href);
    }
  }
  function navigate(next: StorefrontView) {
    changeView(next);
    scrollToStorefront('collection');
  }
  function scrollToStorefront(id: string) {
    const scroll = () => document.getElementById(id)?.scrollIntoView({ behavior: 'instant' });
    if (privacy) window.requestAnimationFrame(scroll);
    else scroll();
  }
  function openPrivacy(event: MouseEvent<HTMLAnchorElement>) {
    followPageLink(event, () => {
      if (privacy) return;
      privacyOpener.current = event.currentTarget;
      window.history.pushState(null, '', privacyHref);
      setPrivacy(true);
      document.getElementById('top')?.scrollIntoView?.({ behavior: 'instant' });
    });
  }
  function addProduct(product: Product, size: Size) {
    setCart((items) => addItem(items, { productId: product.id, size, quantity: 1 }));
    setToast({ name: product.name, size });
  }
  function openCart() {
    setSelection(null);
    setCartOpen(true);
    setToast(null);
  }
  function chooseColor(product: Product) {
    setSelection({ productId: product.id, model: modelKey(product) });
  }

  return (
    <div id="top" className={privacy ? 'store-site store-site--privacy' : 'store-site'}>
      <a className="skip-link" href={privacy ? '#privacy-title' : '#collection'}>
        {t('store.skip')}
      </a>
      <Header
        count={cart.reduce((sum, item) => sum + item.quantity, 0)}
        favorites={favoriteCount}
        onHome={() => {
          setQuery('');
          setCategory('all');
          navigate('catalog');
        }}
        onCart={openCart}
        onFavorites={() => goToCollection('all', true)}
      />
      <main>
        <div hidden={privacy}>
          <StorefrontContent
            view={view}
            onNavigate={navigate}
            catalog={{
              products,
              loading,
              error: loadError,
              onRetry: retryLoad,
              query,
              onQuery: setQuery,
              category,
              onCategory: (value) => {
                setCategory(value);
                changeView('catalog');
              },
              favorites: favoriteIds,
              favoritesOnly: view === 'wishlist',
              onShowAll: () => goToCollection(),
              onFavorite: (product) =>
                toggleFavorite(
                  product.id,
                  models.get(modelKey(product))?.map(({ id }) => id),
                ),
              onSelect: chooseColor,
            }}
          />
          <Newsletter onPrivacy={openPrivacy} />
        </div>
        {privacy ? (
          <PrivacyPage onCatalog={(event) => followPageLink(event, () => navigate('catalog'))} />
        ) : null}
      </main>
      <Footer
        onInfo={setInfo}
        onPrivacy={openPrivacy}
        privacyActive={privacy}
        motionEnabled={motionEnabled}
        onMotionChange={setMotionEnabled}
      />
      {!privacy && (
        <>
          <BrandMotion enabled={motionEnabled} />
          <RequestLoader />
        </>
      )}
      {toast && !selected ? (
        <div className="toast" role="status">
          <BrandIcon name="check" size={17} />
          <span>{t('{0} / {1} — в корзине', { 0: t(toast.name), 1: toast.size })}</span>
          <button onClick={openCart}>
            {t('В корзину')} <BrandIcon name="arrow-right" size={14} />
          </button>
        </div>
      ) : null}
      {selected ? (
        <ProductDetail
          key={modelKey(selected)}
          product={selected}
          colors={models.get(modelKey(selected))}
          config={config}
          onClose={() => setSelection(null)}
          onColorChange={chooseColor}
          onAdd={(size, product) => addProduct(product, size)}
          onCart={openCart}
        />
      ) : null}
      {cartOpen ? (
        <Cart
          items={cart}
          config={config}
          products={products}
          onStockConflict={refreshCatalog}
          onRestore={(restored) =>
            setCart((current) =>
              current.length
                ? current
                : restored.map(({ productId, size, quantity }) => ({ productId, size, quantity })),
            )
          }
          onClose={() => setCartOpen(false)}
          onComplete={(receipt) =>
            setCart((items) => (confirmsSelection(receipt, items) ? [] : items))
          }
          onQuantity={(id, size, quantity) =>
            setCart((items) => setQuantity(items, id, size, quantity))
          }
        />
      ) : null}
      {info ? <InfoDialog config={config} info={info} onClose={() => setInfo(null)} /> : null}
    </div>
  );
}
