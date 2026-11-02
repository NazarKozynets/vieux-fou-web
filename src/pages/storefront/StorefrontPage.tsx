import { BrandIcon } from '../../shared/ui/BrandIcon';
import { useI18n } from '../../shared/i18n/useI18n';
import { useEffect, useState } from 'react';
import type { Category, Product, Size } from '../../entities/product/model/types';
import type { StoreConfig } from '../../shared/api/types';
import { addItem, setQuantity } from '../../features/cart/model/cart';
import { useCart } from '../../features/cart/model/useCart';
import { useFavorites } from '../../features/favorites/model/useFavorites';
import { loadStorefront } from '../../features/catalog/api/catalog';
import { ProductDetail } from '../../entities/product/ui/ProductDetail';
import { Cart } from '../../widgets/cart/Cart';
import { Footer, Header, type Info } from '../../widgets/brand/Brand';
import { InfoDialog } from '../../widgets/brand/InfoDialog';
import { Collection } from '../../features/catalog/ui/Collection';
import { Newsletter } from '../../features/newsletter/ui/Newsletter';
import { useMotionPreference } from '../../widgets/brand-motion/useMotionPreference';
import { BrandMotion } from '../../widgets/brand-motion/BrandMotion';
import { RequestLoader } from '../../shared/ui/RequestLoader';

export function StorefrontPage() {
  const { t } = useI18n();
  const { enabled: motionEnabled, setEnabled: setMotionEnabled } = useMotionPreference();
  const [products, setProducts] = useState<Product[]>([]);
  const [config, setConfig] = useState<StoreConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [retry, setRetry] = useState(0);
  const [category, setCategory] = useState<'all' | Category>('all');
  const [query, setQuery] = useState('');
  const { favorites, setFavorites, toggleFavorite } = useFavorites();
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const { cart, setCart } = useCart();
  const [selected, setSelected] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [info, setInfo] = useState<Info>(null);
  const [toast, setToast] = useState<{ name: string; size: Size } | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    loadStorefront(controller.signal)
      .then(({ products: data, config: settings }) => {
        if (controller.signal.aborted) return;
        setProducts(data);
        setConfig(settings);
        const currentProducts = new Map(data.map((product) => [product.id, product]));
        const validVariants = new Set(
          data.flatMap((product) => product.sizes.map((size) => `${product.id}:${size}`)),
        );
        setCart((items) =>
          items.filter((item) => validVariants.has(`${item.productId}:${item.size}`)),
        );
        setFavorites((items) => items.filter((id) => currentProducts.has(id)));
      })
      .catch((error: Error) => {
        if (!controller.signal.aborted) setLoadError(error.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [retry, setCart, setFavorites]);

  useEffect(() => {
    if (!toast) return;
    const timeout = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timeout);
  }, [toast]);

  function retryLoad() {
    setLoading(true);
    setLoadError('');
    setConfig(null);
    setRetry((value) => value + 1);
  }
  function goToCollection(nextCategory: 'all' | Category = 'all', onlyFavorites = false) {
    setCategory(nextCategory);
    setFavoritesOnly(onlyFavorites);
    document.getElementById(onlyFavorites ? 'collection' : 'catalog-products')?.scrollIntoView({
      behavior: 'instant',
    });
  }
  function addProduct(product: Product, size: Size) {
    setCart((items) => addItem(items, { productId: product.id, size, quantity: 1 }));
    setToast({ name: product.name, size });
  }
  function openCart() {
    setSelected(null);
    setCartOpen(true);
    setToast(null);
  }

  return (
    <div id="top" className="store-site">
      <a className="skip-link" href="#collection">
        {t('Перейти к каталогу')}
      </a>
      <Header
        count={cart.reduce((sum, item) => sum + item.quantity, 0)}
        favorites={favorites.length}
        onHome={() => {
          setQuery('');
          goToCollection();
        }}
        onCart={openCart}
        onFavorites={() => goToCollection('all', true)}
      />
      <main>
        <Collection
          products={products}
          loading={loading}
          error={loadError}
          onRetry={retryLoad}
          query={query}
          onQuery={setQuery}
          category={category}
          onCategory={(value) => {
            setCategory(value);
            setFavoritesOnly(false);
          }}
          favorites={new Set(favorites)}
          favoritesOnly={favoritesOnly}
          onShowAll={() => goToCollection()}
          onFavorite={toggleFavorite}
          onSelect={setSelected}
        />
        <Newsletter onPrivacy={() => setInfo('privacy')} />
      </main>
      <Footer onInfo={setInfo} motionEnabled={motionEnabled} onMotionChange={setMotionEnabled} />
      <BrandMotion enabled={motionEnabled} />
      <RequestLoader />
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
          key={selected.id}
          product={selected}
          config={config}
          onClose={() => setSelected(null)}
          onAdd={(size) => addProduct(selected, size)}
          onCart={openCart}
        />
      ) : null}
      {cartOpen ? (
        <Cart
          items={cart}
          config={config}
          products={products}
          onClose={() => setCartOpen(false)}
          onComplete={() => setCart([])}
          onQuantity={(id, size, quantity) =>
            setCart((items) => setQuantity(items, id, size, quantity))
          }
        />
      ) : null}
      {info ? <InfoDialog config={config} info={info} onClose={() => setInfo(null)} /> : null}
    </div>
  );
}
