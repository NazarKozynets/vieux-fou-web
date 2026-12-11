import { useEffect, useRef, useState } from 'react';
import type { Product, StoreConfig } from '../../shared/api/types';
import { loadProducts, loadStorefront } from '../../features/catalog/api/catalog';
import { subscribeToCatalog } from '../../features/catalog/api/catalog-realtime';

export function useCatalog() {
  const [products, setProducts] = useState<Product[]>([]);
  const [config, setConfig] = useState<StoreConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  const refresh = useRef<(() => void) | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    let unsubscribe: (() => void) | undefined;
    let refreshing = false;
    let dirty = false;

    async function refreshProducts() {
      if (refreshing) {
        dirty = true;
        return;
      }
      refreshing = true;
      do {
        dirty = false;
        try {
          const snapshot = await loadProducts(signal);
          if (!signal.aborted) setProducts(snapshot);
        } catch {
          // Keep the last successful snapshot. The next invalidation can retry.
        }
      } while (dirty && !signal.aborted);
      refreshing = false;
    }

    void loadStorefront(signal)
      .then(({ products: snapshot, config: settings }) => {
        if (signal.aborted) return;
        setProducts(snapshot);
        setConfig(settings);
        refresh.current = () => void refreshProducts();
        if (snapshot.some((color) => color.availability !== undefined)) {
          unsubscribe = subscribeToCatalog(refresh.current);
        }
      })
      .catch((caught: Error) => {
        if (!signal.aborted) setError(caught.message);
      })
      .finally(() => {
        if (!signal.aborted) setLoading(false);
      });

    return () => {
      controller.abort();
      unsubscribe?.();
      refresh.current = null;
    };
  }, [retry]);

  return {
    products,
    config,
    loading,
    error,
    refreshCatalog: () => refresh.current?.(),
    retryLoad: () => {
      setLoading(true);
      setError('');
      setConfig(null);
      setRetry((value) => value + 1);
    },
  };
}
