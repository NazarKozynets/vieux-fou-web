import { useEffect, useEffectEvent, useRef, useState } from 'react';
import type { Product, StoreConfig } from '../../shared/api/types';
import { loadProducts, loadStorefront } from '../../features/catalog/api/catalog';
import { subscribeToCatalog } from '../../features/catalog/api/catalog-realtime';

export function useCatalog(onSnapshot: (products: Product[]) => void) {
  const [products, setProducts] = useState<Product[]>([]);
  const [config, setConfig] = useState<StoreConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  const refresh = useRef<(() => void) | null>(null);
  const acceptSnapshot = useEffectEvent((snapshot: Product[]) => {
    setProducts(snapshot);
    onSnapshot(snapshot);
  });

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    let unsubscribe: (() => void) | undefined;
    let refreshing = false;
    let dirty = false;
    let refreshTimer: ReturnType<typeof setTimeout>;
    let retryDelay = 1000;

    async function refreshProducts() {
      if (signal.aborted) return;
      if (refreshing) {
        dirty = true;
        return;
      }
      clearTimeout(refreshTimer);
      refreshing = true;
      let failed = false;
      do {
        dirty = false;
        try {
          const snapshot = await loadProducts(signal);
          if (!signal.aborted) acceptSnapshot(snapshot);
          failed = false;
        } catch {
          failed = true;
        }
      } while (dirty && !signal.aborted);
      refreshing = false;
      if (signal.aborted) return;
      if (failed) {
        refreshTimer = setTimeout(() => void refreshProducts(), retryDelay);
        retryDelay = Math.min(retryDelay * 2, 30_000);
      } else {
        retryDelay = 1000;
      }
    }

    void loadStorefront(signal)
      .then(({ products: snapshot, config: settings }) => {
        if (signal.aborted) return;
        acceptSnapshot(snapshot);
        setConfig(settings);
        refresh.current = () => void refreshProducts();
        unsubscribe = subscribeToCatalog(refresh.current);
      })
      .catch((caught: Error) => {
        if (!signal.aborted) setError(caught.message);
      })
      .finally(() => {
        if (!signal.aborted) setLoading(false);
      });

    return () => {
      controller.abort();
      clearTimeout(refreshTimer);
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
