export const campaignImageDirectory = '/images/collections/the-four-horseman';

// Points are relative to the centered 16:9 artwork window, not the full panorama.
export const campaignLooks = [
  {
    productId: 'vf-knit-01',
    image: 'ecru',
    x: 39.5,
    y: 36,
    hotspot: { left: 25, top: 7, width: 25, height: 46 },
  },
  {
    productId: 'vf-tee-01',
    image: 'black',
    x: 80.5,
    y: 30.6,
    hotspot: { left: 69, top: 13, width: 24, height: 42 },
  },
] as const;

export function campaignLookFor(productId: string) {
  return campaignLooks.find((look) => look.productId === productId);
}
