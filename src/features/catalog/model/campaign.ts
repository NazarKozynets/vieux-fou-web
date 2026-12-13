export const campaignImageDirectory = '/images/collections/the-four-horseman';

// Keep the packshot fallback for variants that were not styled in the campaign.
export const campaignLooks = [
  {
    productId: 'vf-knit-01',
    image: 'ecru',
    x: 43,
    y: 36,
    hotspot: { left: 30, top: 9, width: 24, height: 43 },
  },
  {
    productId: 'vf-tee-01',
    image: 'black',
    x: 86,
    y: 35,
    hotspot: { left: 76, top: 13, width: 20, height: 42 },
  },
] as const;

export function campaignLookFor(productId: string) {
  return campaignLooks.find((look) => look.productId === productId);
}
