export interface CatalogImage {
  src: string;
  width: number;
  height: number;
  crop: { left: number; top: number; width: number; height: number };
}

interface CatalogPresentation extends CatalogImage {
  detail?: CatalogImage;
}

// Keyed by the exact source image: a reused ID must never borrow another garment's art.
const presentations: Record<string, CatalogPresentation> = {
  '/images/clo/maille-ligne-front.webp': {
    src: '/images/catalog/maille-ligne-front.png',
    width: 1254,
    height: 1254,
    crop: { left: 90, top: 199, width: 1074, height: 900 },
    detail: {
      src: '/images/clo/maille-ligne-front.webp',
      width: 1800,
      height: 1800,
      crop: { left: 760, top: 1010, width: 390, height: 260 },
    },
  },
  '/images/clo/maille-monogram-front.webp': {
    src: '/images/catalog/maille-monogram-front.png',
    width: 941,
    height: 1672,
    crop: { left: 48, top: 353, width: 808, height: 938 },
    detail: {
      src: '/images/clo/maille-monogram-front.webp',
      width: 1012,
      height: 1800,
      crop: { left: 290, top: 620, width: 420, height: 280 },
    },
  },
  '/images/clo/tee-noir-front.webp': {
    src: '/images/catalog/tee-noir-front.png',
    width: 940,
    height: 1673,
    crop: { left: 17, top: 275, width: 906, height: 1141 },
  },
  '/images/clo/tee-blanc-front.webp': {
    src: '/images/catalog/tee-blanc-front.png',
    width: 940,
    height: 1673,
    crop: { left: 29, top: 473, width: 886, height: 1145 },
  },
};

export function catalogPresentation(sourceImage: string): CatalogPresentation | undefined {
  return Object.hasOwn(presentations, sourceImage) ? presentations[sourceImage] : undefined;
}
