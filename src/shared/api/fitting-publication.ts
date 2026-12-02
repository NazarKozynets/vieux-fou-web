import { useEffect, useState } from 'react';
import { staticAsset } from './http';

interface LocalizedName {
  uk: string;
  en: string;
}
export interface PublishedProfile {
  id: string;
  stature: number;
  height: number;
  chest: number;
  waist: number;
  modelUrl: string;
  modelBytes?: number;
  posterUrl?: string;
  views?: { angle: number; url: string }[];
}
export interface PublishedVariant {
  size: string;
  color: string;
  colorName: LocalizedName;
  /** Exact catalog colour value; a SKU may expose only one of several prepared colours. */
  catalogColor?: string;
  profiles: PublishedProfile[];
}
export interface FittingPublication {
  schemaVersion: 1;
  product: { id: string; name: LocalizedName };
  revision: string;
  variants: PublishedVariant[];
}

export const fittingId = (value: string) => /^[a-z0-9][a-z0-9-]{0,47}$/.test(value);
const record = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const localized = (value: unknown): value is LocalizedName =>
  record(value) &&
  ['uk', 'en'].every(
    (key) =>
      typeof value[key] === 'string' && value[key].trim().length > 0 && value[key].length <= 160,
  );

export function parsePublication(value: unknown, product: string): FittingPublication {
  if (
    !fittingId(product) ||
    !record(value) ||
    value.schemaVersion !== 1 ||
    !record(value.product) ||
    value.product.id !== product ||
    !localized(value.product.name) ||
    typeof value.revision !== 'string' ||
    !/^[a-f0-9]{16}$/.test(value.revision) ||
    !Array.isArray(value.variants) ||
    !value.variants.length ||
    value.variants.length > 30
  ) {
    throw new Error('Invalid fitting publication');
  }
  const variants = new Set<string>();
  for (const variant of value.variants) {
    if (
      !record(variant) ||
      typeof variant.size !== 'string' ||
      !fittingId(variant.size) ||
      typeof variant.color !== 'string' ||
      !fittingId(variant.color) ||
      !localized(variant.colorName) ||
      (variant.catalogColor !== undefined &&
        (typeof variant.catalogColor !== 'string' ||
          !variant.catalogColor.trim() ||
          variant.catalogColor.length > 160)) ||
      !Array.isArray(variant.profiles) ||
      !variant.profiles.length ||
      variant.profiles.length > 30 ||
      variants.has(`${variant.size}/${variant.color}`)
    )
      throw new Error('Invalid fitting variant');
    variants.add(`${variant.size}/${variant.color}`);
    const ids = new Set<string>();
    for (const profile of variant.profiles) {
      if (
        !record(profile) ||
        typeof profile.id !== 'string' ||
        !fittingId(profile.id) ||
        ids.has(profile.id)
      ) {
        throw new Error('Invalid fitting profile');
      }
      ids.add(profile.id);
      for (const [field, min, max] of [
        ['height', 140, 210],
        ['stature', 140, 210],
        ['chest', 65, 150],
        ['waist', 50, 150],
      ] as const) {
        const number = profile[field];
        if (
          typeof number !== 'number' ||
          !Number.isFinite(number) ||
          number < min ||
          number > max
        ) {
          throw new Error('Invalid fitting measurements');
        }
      }
      if (
        Math.abs((profile.stature as number) - (profile.height as number)) > 0.5 ||
        typeof profile.modelUrl !== 'string' ||
        !new RegExp(
          `^/try-on/${product}/${value.revision}/[0-9]+-[a-z0-9-]+-[a-f0-9]{16}\\.glb$`,
        ).test(profile.modelUrl)
      )
        throw new Error('Invalid fitting asset URL');
      if (
        profile.modelBytes !== undefined &&
        (typeof profile.modelBytes !== 'number' ||
          !Number.isSafeInteger(profile.modelBytes) ||
          profile.modelBytes <= 0 ||
          profile.modelBytes > 256 * 1024 * 1024)
      )
        throw new Error('Invalid fitting model size');
      if (profile.posterUrl !== undefined || profile.views !== undefined) {
        const mediaBase = `/try-on/${product}/${value.revision}/`;
        const image = (url: unknown, suffix: string) =>
          typeof url === 'string' &&
          new RegExp(`^${mediaBase}[0-9]+-[a-z0-9-]+-[a-f0-9]{16}-${suffix}\\.webp$`).test(url);
        if (
          !image(profile.posterUrl, 'poster') ||
          !Array.isArray(profile.views) ||
          profile.views.length !== 8 ||
          !profile.views.every(
            (view, index) =>
              record(view) && view.angle === index * 45 && image(view.url, `view-${index}`),
          )
        )
          throw new Error('Invalid fitting image gallery');
      }
    }
  }
  return value as unknown as FittingPublication;
}

export function useFittingPublication(product: string | null) {
  const [result, setResult] = useState<{ product: string; data: FittingPublication | null } | null>(
    null,
  );
  useEffect(() => {
    if (!product || !fittingId(product)) return;
    const abort = new AbortController();
    void staticAsset<unknown>(`/try-on/${product}/manifest.json`, { signal: abort.signal })
      .then((value) => parsePublication(value, product))
      .then((data) => {
        if (!abort.signal.aborted) setResult({ product, data });
      })
      .catch(() => {
        if (!abort.signal.aborted) setResult({ product, data: null });
      });
    return () => abort.abort();
  }, [product]);
  return {
    data: result?.product === product ? result.data : null,
    loading: Boolean(product && fittingId(product) && result?.product !== product),
  };
}
