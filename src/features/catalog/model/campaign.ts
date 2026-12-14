export const campaignImageDirectory = '/images/collections/the-four-horseman';

// Points are relative to the artwork canvas, excluding the ultrawide margins.
export const campaignLooks = [
  {
    productId: 'vf-knit-01',
    image: 'ecru',
    x: 41.6,
    y: 33,
    hotspot: { left: 30, top: 13, width: 19, height: 58 },
  },
  {
    productId: 'vf-tee-01',
    image: 'black',
    x: 77.8,
    y: 32,
    hotspot: { left: 72, top: 19, width: 19, height: 56 },
  },
] as const;

export function campaignLookFor(productId: string) {
  return campaignLooks.find((look) => look.productId === productId);
}
