export type StorefrontView = 'catalog' | 'wishlist' | 'orders';

export function readStorefrontView(): StorefrontView {
  const view = new URLSearchParams(window.location.search).get('view');
  return view === 'wishlist' || view === 'orders' ? view : 'catalog';
}

export function storefrontHref(view: StorefrontView): string {
  const url = new URL(window.location.href);
  if (view === 'catalog') url.searchParams.delete('view');
  else url.searchParams.set('view', view);
  url.hash = 'collection';
  return `${url.pathname}${url.search}${url.hash}`;
}
