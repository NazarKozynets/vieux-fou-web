export type StorefrontView = 'catalog' | 'wishlist' | 'orders';

export const privacyHref = '/privacy';

export function isPrivacyPath(pathname: string): boolean {
  return pathname === privacyHref || pathname === `${privacyHref}/`;
}

export function readStorefrontView(): StorefrontView {
  const view = new URLSearchParams(window.location.search).get('view');
  return view === 'wishlist' || view === 'orders' ? view : 'catalog';
}

export function storefrontHref(view: StorefrontView): string {
  const current = window.location;
  const url = new URL(isPrivacyPath(current.pathname) ? '/' : current.href, current.origin);
  if (view === 'catalog') url.searchParams.delete('view');
  else url.searchParams.set('view', view);
  url.hash = 'collection';
  return `${url.pathname}${url.search}${url.hash}`;
}
