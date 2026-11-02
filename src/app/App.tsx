import { lazy, Suspense } from 'react';
import { StorefrontPage } from '../pages/storefront/StorefrontPage';

const FittingPreview = lazy(() =>
  import('../pages/fitting-preview/FittingPreviewPage').then((module) => ({
    default: module.FittingPreviewPage,
  })),
);

export function App() {
  if (window.location.pathname === '/fitting-preview') {
    return (
      <Suspense fallback={null}>
        <FittingPreview />
      </Suspense>
    );
  }
  return <StorefrontPage />;
}
