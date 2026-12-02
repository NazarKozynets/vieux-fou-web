import { useEffect, useState } from 'react';
import { loadOptions } from '../api/commerce';
export function useCommerceOptions(enabled: boolean) {
  const [options, setOptions] = useState<Awaited<ReturnType<typeof loadOptions>> | null>(null);
  const [failed, setFailed] = useState(false);
  const [version, setVersion] = useState(0);
  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    void loadOptions(controller.signal)
      .then((value) => {
        if (!controller.signal.aborted) setOptions(value);
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [enabled, version]);
  return {
    options,
    failed,
    retry: () => {
      setFailed(false);
      setVersion((value) => value + 1);
    },
  };
}
export type CommerceOptionsState = ReturnType<typeof useCommerceOptions>;
