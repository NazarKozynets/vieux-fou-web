import { useEffect, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import type { Category, Product, Size } from '../../entities/product/model/types';
import type { StoreConfig } from '../../shared/api/types';
import { addItem, setQuantity } from '../../features/cart/model/cart';
import { useCart } from '../../features/cart/model/useCart';
import { useFavorites } from '../../features/favorites/model/useFavorites';
import { loadStorefront } from '../../features/catalog/api/catalog';
import { ProductDetail } from '../../entities/product/ui/ProductDetail';
import { Cart } from '../../widgets/cart/Cart';
import { Atelier, Campaign, Footer, Header, type Info } from '../../widgets/brand/Brand';
import { MobileMenu } from '../../widgets/brand/MobileMenu';
import { InfoDialog } from '../../widgets/brand/InfoDialog';
import { SearchDialog } from '../../features/search/ui/SearchDialog';
import { Collection } from '../../features/catalog/ui/Collection';
import { Newsletter } from '../../features/newsletter/ui/Newsletter';

export function StorefrontPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [config, setConfig] = useState<StoreConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [retry, setRetry] = useState(0);
  const [category, setCategory] = useState<'all' | Category>('all');
  const { favorites, setFavorites, toggleFavorite } = useFavorites();
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const { cart, setCart } = useCart();
  const [selected, setSelected] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [info, setInfo] = useState<Info>(null);
  const [toast, setToast] = useState('');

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
    const timeout = setTimeout(() => setToast(''), 3500);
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
    setMobileOpen(false);
    document.getElementById('collection')?.scrollIntoView({
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  }
  function addProduct(product: Product, size: Size) {
    setCart((items) => addItem(items, { productId: product.id, size, quantity: 1 }));
    setToast(`${product.name} / ${size} — в корзине`);
  }
  function openCart() {
    setSelected(null);
    setCartOpen(true);
    setToast('');
  }
  function openStory() {
    setMobileOpen(false);
    setInfo('story');
  }

  return (
    <div id="top" className="atelier-site">
      <a className="skip-link" href="#collection">
        Перейти к коллекции
      </a>
      <Header
        count={cart.reduce((sum, item) => sum + item.quantity, 0)}
        favorites={favorites.length}
        onMenu={() => setMobileOpen(true)}
        onSearch={() => setSearchOpen(true)}
        onCart={openCart}
        onCollection={() => goToCollection()}
        onFavorites={() => goToCollection('all', true)}
        onStory={openStory}
      />
      <main>
        <Campaign
          products={products}
          onSelect={setSelected}
          onCollection={() => goToCollection()}
        />
        <Collection
          products={products}
          loading={loading}
          error={loadError}
          onRetry={retryLoad}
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
        <Atelier onStory={openStory} />
        <Newsletter onPrivacy={() => setInfo('privacy')} />
      </main>
      <Footer onCollection={() => goToCollection()} onInfo={setInfo} />
      {toast && !selected ? (
        <div className="toast" role="status">
          <Check size={17} />
          <span>{toast}</span>
          <button onClick={openCart}>
            ОТКРЫТЬ <ArrowRight size={14} />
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
      {searchOpen ? (
        <SearchDialog
          products={products}
          onClose={() => setSearchOpen(false)}
          onSelect={(product) => {
            setSearchOpen(false);
            setSelected(product);
          }}
        />
      ) : null}
      {mobileOpen ? (
        <MobileMenu
          favorites={favorites.length}
          onClose={() => setMobileOpen(false)}
          onCollection={goToCollection}
          onFavorites={() => goToCollection('all', true)}
          onStory={openStory}
        />
      ) : null}
      {info ? (
        <InfoDialog
          config={config}
          info={info}
          onClose={() => setInfo(null)}
          onCollection={() => goToCollection()}
        />
      ) : null}
    </div>
  );
}
