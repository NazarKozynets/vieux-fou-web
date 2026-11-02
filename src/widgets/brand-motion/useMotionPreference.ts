import { useEffect, useState } from 'react';
const preferenceKey = 'vf-background-motion-v1';
const query = '(prefers-reduced-motion: reduce)';
function media() {
  return typeof window.matchMedia === 'function' ? window.matchMedia(query) : null;
}
export function useMotionPreference() {
  const [preference, setPreference] = useState<boolean | null>(() => {
    try {
      const saved = localStorage.getItem(preferenceKey);
      return saved === 'on' ? true : saved === 'off' ? false : null;
    } catch {
      return null;
    }
  });
  const [reduced, setReduced] = useState(() => media()?.matches ?? false);
  useEffect(() => {
    const source = media();
    if (!source) return;
    const update = () => setReduced(source.matches);
    update();
    source.addEventListener?.('change', update);
    return () => source.removeEventListener?.('change', update);
  }, []);
  function setEnabled(value: boolean) {
    setPreference(value);
    try {
      localStorage.setItem(preferenceKey, value ? 'on' : 'off');
    } catch {
      /* Storage is optional. */
    }
  }
  return { enabled: preference ?? !reduced, setEnabled };
}
