# Vieux Fou — mist and oil preview

Implemented on 2026-11-01 as a reversible visual trial. The user's attached screenshot selects the oil-painted old man, with the exact same cold slate atmosphere, untidy white beard, twig circlet and coarse dark clothing. The attachment is the visual source of truth for this preview. A drawn-animation direction remains a possible later alternative.

## Design and implementation

The existing storefront receives a cold graphite/slate palette, an oil-painted mist clearing and a transparent character illustration beside the collection intro. The name's French meaning is explained in the intro and brand information dialog. The original vector marks, real CLO product imagery and commerce behavior remain in place. The later language/type update replaces EB Garamond with Cormorant Garamond and adds Ukrainian/English throughout the shop; see [languages and type](languages-and-type.md).

Tokens: page `#142128`, surface `#202e35`, text `#ece9df`, secondary `#b8c3c2`, lines `#52666f`, link/accent `#d4b5ad`, primary button `#71434d` with text `#f5ece4`. Contrast on the surface: primary text 11.50:1, secondary 7.73:1, accent 7.32:1; primary button text 6.89:1. Errors are `#f5b5a8` (8.02:1). The fog image is darkened and faded into solid graphite; product metadata rests on the solid page background.

`src/app/mist-theme.css` is imported after the existing styles. It owns the palette, atmosphere, portrait arrangement, skeleton texture and matching commerce surfaces. Removing that import restores the paper palette and hides the extra character/meaning line, because the base stylesheet keeps them hidden. To try the drawn alternative, replace the themed artwork and adjust this stylesheet; catalog state and business code do not need changing.

`CollectionIntro` owns only the intro markup and keeps the existing heading ID. Favorites uses a compact intro without the portrait. No new backend, API, storage schema, routing, component library or dependencies were introduced. This is a static visual preview: a walk cycle, timed appearances and character loaders are not represented as completed animations. Current skeletons use the new atmospheric texture without artificial loading delays.

## Generated assets

Both images were generated with the built-in ImageGen tool and copied into the client; the original generated images were retained. No original garment or logo file was edited. No post-generation retouching was performed.

| Asset                             | Workspace path                                            | SHA256                                                             |
| --------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------ |
| Transparent oil-painted character | `D:/vieux-fou/client/public/images/brand/old-man-oil.png` | `0c3d4a1908b58840eecf1e0063649580c5d7a1b557f401ad438d8c03040a6f1f` |
| Oil-painted mist clearing         | `D:/vieux-fou/client/public/images/brand/fog-oil.png`     | `d243dc9a016f730d04f7a70d1876b2a924c70bf6bb231bab3c4f9edd65346d66` |

Character source: generated `exec-552c64d5-9697-4da6-a24c-d309b86be183.png`; background source: generated `exec-7c4f7e10-c3c6-4396-8876-bebceda8c84a.png`, both under `C:/Users/Admin/.codex/generated_images/01a196e4-ed46-7731-931a-ca2a3ed0a8ff/`. Character source is RGBA with a real alpha channel; background is RGB. They are full-resolution PNGs for this local visual trial (about 4.9 MiB combined).

### Character prompt

```text
Use case: background-extraction / identity-preserve.
Asset type: final transparent PNG character cutout for the Vieux Fou website.
Input image 1 is the APPROVED oil-painted character sheet. Extract and faithfully reconstruct ONLY the LARGE full-body man on the LEFT as ONE isolated full-body figure. Preserve his exact gaunt hunched silhouette, odd raised hand gesture, intense sideways glance, weathered hooked nose, sparse flying grey hair, long tangled dirty-white beard and crooked thin twig circlet. Preserve the coarse loose frayed charcoal tunic, ragged dark trousers and bare feet. Keep the rich broken oil brush strokes and cold slate-blue reflected light. This is the same old madman, not a handsome or fashionable grandfather. No redesign, no new wardrobe, no props.
Composition: ONE full-body figure centered vertically in a tight but safe portrait canvas, entire circlet, hands and feet visible with small clean margins. Remove the entire environment, ground, fog, panel studies, portrait inset, walking inset, panel borders and number. The cutout must have an actually transparent alpha background with no painted backdrop, no vignette, no paper, no checkerboard drawing, no floor plane and no contact shadow. Keep fine wispy beard/hair/cloth edges where possible. No words, labels, logo or watermark.
```

Reference: approved oil-painted sheet `exec-77260d6b-80a9-4521-9779-50762287a5bb.png`. `transparent_background: true`.

### Background prompt

```text
Use case: stylized-concept.
Asset type: final panoramic website background painting for Vieux Fou.
Input image 1 is a STYLE AND PALETTE reference only: copy its expressive oil-paint handling, cool desaturated slate-grey/blue fog and damp charcoal ground. Do NOT include the old man, faces, circlets, figures or sheet layout.
Input image 2 is a COMPOSITION reference: an empty misty wild clearing with trees at far edges, very low dark stony foreground, quiet central fog.
Create ONE wide panoramic atmospheric oil painting, about 21:9. Layered cold slate-blue-grey mist with muted grey-teal, near-black charcoal damp earth limited to bottom 12–15% and faint bare tree silhouettes only at the extreme edges. Large central area calm, low contrast and mostly mist for readable website headings and controls. Visible authored bristle marks in the ground and edges, subtle scumbled paint in the fog, irregular natural texture. Palette #19272d / #354a53 / #60767e / pale cool grey. Darker perimeter and base should blend naturally into a graphite website background. No warm parchment, orange light, glowing particles, neon, magic, buildings, people, old man, clothing, products, UI, panels, text, numbers or watermark. Restrained, atmospheric and unsettling, with the approved oil-paint mood.
```

References: approved oil sheet above and the earlier mist landscape `exec-2857ca24-f8e9-4fe8-af61-43bcdfe12cb6.png`. `transparent_background: false`.

## Verification

- Final client suite: 25 tests across 8 files passed. Lint, TypeScript, dependency boundaries, vendored API freshness, formatting and production build passed. React Doctor changed scope: 90/100, no new diagnostics; the pre-existing native-dialog backdrop-handler warning is documented in the boutique verification report.
- Browser checks at logical widths 360, 390, 768, 1280, 1440 and 1920 showed no horizontal overflow; the portrait is visible in the collection and absent from compact favorites. Product columns remain 2 below 1200px and 4 from 1200px, with the existing single column below 360px.
- Search submission and clearing, empty price filters/reset, favorites heading visibility, front/back gallery, size selection, adding a cart line, shipping total and mobile checkout were checked. Escape returns focus to the product opener. The temporary cart line was removed; no order or newsletter request was submitted.
- Source review found insufficient contrast in the small intro description over a bright patch of fog. The scrim was strengthened to a minimum 0.6 opacity and the intro description changed to the primary ink. Conservative worst-case text contrast over the actual fog image is now 4.72:1, independently checked by the reviewer. No remaining material review findings.
- Saved preview screenshots: `D:/vieux-fou/docs/screenshots/16-mist-oil-desktop.jpg` and `D:/vieux-fou/docs/screenshots/17-mist-oil-mobile.jpg`.

The scene is static for this review, with no timed walk, artificial wait or decorative motion. The inherited reduced-motion support remains. No deployment, Git commit, dependency installation or backend edit was part of this preview.
