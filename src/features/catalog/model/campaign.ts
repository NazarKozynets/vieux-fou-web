export const campaignImageDirectory = '/images/collections/the-four-horseman';

// Points are relative to the artwork canvas, excluding the ultrawide margins.
export const campaignLooks = [
  {
    productId: 'vf-knit-01',
    image: 'ecru',
    x: 43.4,
    y: 35.2,
    hotspot: { left: 33, top: 14, width: 16, height: 61 },
  },
  {
    productId: 'vf-tee-01',
    image: 'black',
    x: 75.8,
    y: 30.2,
    hotspot: { left: 67, top: 16, width: 21, height: 62 },
  },
] as const;

export function campaignLookFor(productId: string) {
  return campaignLooks.find((look) => look.productId === productId);
}
