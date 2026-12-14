export const campaignImageDirectory = '/images/collections/the-four-horseman';

// Points are relative to the artwork canvas, excluding the ultrawide margins.
export const campaignLooks = [
  {
    productId: 'vf-knit-01',
    image: 'ecru',
    x: 38.2,
    y: 40.5,
    hotspot: { left: 27, top: 19, width: 20, height: 53 },
  },
  {
    productId: 'vf-tee-01',
    image: 'black',
    x: 86.2,
    y: 40,
    hotspot: { left: 77, top: 22, width: 18, height: 49 },
  },
] as const;

export function campaignLookFor(productId: string) {
  return campaignLooks.find((look) => look.productId === productId);
}
