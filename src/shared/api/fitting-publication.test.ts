import { expect, it } from 'vitest';
import { parsePublication } from './fitting-publication';

export const publicationFixture = () => ({
  schemaVersion: 1,
  product: { id: 'new-thing', name: { uk: 'Річ', en: 'Garment' } },
  revision: '0123456789abcdef',
  variants: [
    {
      size: 'm',
      color: 'cream',
      colorName: { uk: 'Кремовий', en: 'Cream' },
      profiles: [
        {
          id: 'base',
          stature: 178,
          height: 178.02,
          chest: 99.99,
          waist: 85.01,
          modelUrl: '/try-on/new-thing/0123456789abcdef/0-base-0123456789abcdef.glb',
        },
      ],
    },
  ],
});

it('accepts measured product/variant metadata with revision-scoped local assets', () => {
  const value = publicationFixture();
  expect(parsePublication(value, 'new-thing')).toEqual(value);
});

it('validates a complete revision-scoped poster/gallery and model size when provided', () => {
  const value = publicationFixture();
  const media = {
    posterUrl: '/try-on/new-thing/0123456789abcdef/0-base-0123456789abcdef-poster.webp',
    modelBytes: 12345,
    views: Array.from({ length: 8 }, (_, index) => ({
      angle: index * 45,
      url: `/try-on/new-thing/0123456789abcdef/0-base-0123456789abcdef-view-${index}.webp`,
    })),
  };
  Object.assign(value.variants[0].profiles[0], media);
  expect(parsePublication(value, 'new-thing')).toEqual(value);
  const external = structuredClone(value);
  Object.assign(external.variants[0].profiles[0], { posterUrl: 'https://example.com/p.webp' });
  const partial = structuredClone(value);
  Object.assign(partial.variants[0].profiles[0], { views: media.views.slice(1) });
  const duplicate = structuredClone(value);
  Object.assign(duplicate.variants[0].profiles[0], {
    views: media.views.map(() => media.views[0]),
  });
  const oversized = structuredClone(value);
  Object.assign(oversized.variants[0].profiles[0], { modelBytes: Infinity });
  for (const bad of [external, partial, duplicate, oversized]) {
    expect(() => parsePublication(bad, 'new-thing')).toThrow();
  }
});

it('rejects the wrong product, external assets, missing measurements and duplicate variants', () => {
  const wrongProduct = publicationFixture();
  wrongProduct.product.id = 'other';
  const external = publicationFixture();
  external.variants[0].profiles[0].modelUrl = 'https://example.com/model.glb';
  const badMeasure = publicationFixture();
  badMeasure.variants[0].profiles[0].waist = NaN;
  const duplicates = publicationFixture();
  duplicates.variants.push(duplicates.variants[0]);
  const wrongRevision = publicationFixture();
  wrongRevision.revision = 'ffffffffffffffff';
  for (const value of [wrongProduct, external, badMeasure, duplicates, wrongRevision, null]) {
    expect(() => parsePublication(value, 'new-thing')).toThrow();
  }
});
