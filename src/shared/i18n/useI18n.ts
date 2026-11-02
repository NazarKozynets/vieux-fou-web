import { useMemo, useSyncExternalStore } from 'react';
import { getLocale, setLocale, subscribeLocale, translate } from './locale';

export function useI18n() {
  const locale = useSyncExternalStore(subscribeLocale, getLocale);
  return useMemo(
    () => ({
      locale,
      setLocale,
      t: (key: string, params?: Record<string, string | number>) => translate(key, locale, params),
    }),
    [locale],
  );
}
