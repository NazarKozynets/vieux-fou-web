import { messages } from './messages';

export type Locale = 'uk' | 'en';
const storageKey = 'vf-locale-v1';
function readLocale(): Locale {
  try {
    return localStorage.getItem(storageKey) === 'en' ? 'en' : 'uk';
  } catch {
    return 'uk';
  }
}
let current = readLocale();
const listeners = new Set<() => void>();
export const getLocale = () => current;
export function subscribeLocale(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
export function setLocale(locale: Locale) {
  current = locale;
  try {
    localStorage.setItem(storageKey, locale);
  } catch {
    /* Storage is optional. */
  }
  listeners.forEach((listener) => listener());
}
export function translate(
  key: string,
  locale: Locale,
  params: Record<string, string | number> = {},
): string {
  const copy = messages[key]?.[locale === 'uk' ? 0 : 1] ?? key;
  return copy.replace(/\{(\d+)\}/g, (placeholder, name: string) =>
    String(params[name] ?? placeholder),
  );
}
