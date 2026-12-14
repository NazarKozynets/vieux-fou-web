# Assets and licenses

The approved walking mascot also has a production transparent WebP sprite at `public/images/brand/walk-sprite.webp`. It derives from the generated ten-frame sheet and prompt in `public/previews/walk-oil/`; see [mascot-motion.md](mascot-motion.md) for normalization, usage and motion rules. The preview MP4 is not loaded by the storefront.

The frontend refactor preserves the existing local files in `public/`, including the Vieux Fou wordmark/monogram, favicon and original CLO-derived WebP garment renders under `public/images/clo`. These are project-provided brand materials; this repository does not grant a new license to brand artwork or claim ownership of user-supplied originals. Source Desktop/CLO files are outside this repository and were not modified.

The header heart and shopping bag use the standard [Feather](https://github.com/feathericons/feather) shapes. The [MIT notice](../public/Feather-LICENSE.txt) ships with the storefront.

The older local PNG campaign/product assets under `public/images` are retained for compatibility and provenance. No remote image hotlinks or replacement brand marks were introduced. The later user-approved mist/oil preview adds two generated illustration assets under `public/images/brand`; their prompts, source references and hashes are recorded in [mist-oil-preview.md](mist-oil-preview.md). These are brand illustrations, not product photographs.

**The Four Horseman** has four ImageGen campaign crops under `public/images/collections/the-four-horseman`, derived from the approved four-look layout and the [owner-supplied four riders artwork](design/references/four-horseman.png). The card and portrait views use the ecru and black crops for their linked catalogue variants. The 960px and 1600px encodings retain the original scene crop for reference.

The desktop scene uses the [2061px](../public/images/collections/the-four-horseman/scene-complete-2061.webp) and [1440px](../public/images/collections/the-four-horseman/scene-complete-1440.webp) WebP encodings of an ImageGen edit. The references were the original illustration, the earlier wide scene, and a screenshot of the incomplete rightmost horse. The prompt asked for a coherent gray horse in a slightly side-on walking pose, with its hindquarters, four connected legs and four distinct hooves clear of the ground mist. The cinematic palette and the four campaign outfits carry through the edit. The 16:9 interaction area stays proportional as the artwork extends beyond it. On ultrawide displays, only the empty outer landscape blends into `scene-panorama.webp`.

Font assets are bundled locally through Fontsource; the existing SIL Open Font License files remain available at:

- `public/EB-Garamond-LICENSE.txt`
- `public/Manrope-LICENSE.txt`
- `public/Oswald-LICENSE.txt`

The current storefront bundles `@fontsource/cormorant-garamond` (300/400) and `@fontsource/manrope` (400/500/600). CSS uses Unicode ranges, local WOFF2 resources with WOFF fallback, and `font-display: swap`. Latin, Cyrillic, Ukrainian letters and the hryvnia symbol are supported. Times New Roman and Arial are the fallback families. The new public license is `public/Cormorant-Garamond-LICENSE.txt`. EB Garamond and Oswald are historical and are not loaded.

The original wordmark is outlined vector artwork. Its current AI/SVG files do not identify a source typeface. At the user's request, Cormorant Garamond replaces the earlier EB Garamond approximation. It is a visual companion, not a claim about the exact logo font. The old PSD's BradleyHandITC record belongs to another logo version. See [languages and type](languages-and-type.md).

Interface glyphs use handwritten 24px SVG geometry in `src/shared/ui/BrandIcon.tsx`, informed by the user-approved `docs/design/gothic-icons-study-01.png`. The study used built-in ImageGen; the complete prompt is saved as `docs/design/gothic-icons-study-01-prompt.txt`. The PNG is not used as a UI sprite. Lucide was replaced and removed from dependencies. Other dependencies retain their package licenses. No customer orders, subscriber emails, database files, secrets or private environment settings belong in this client repository.

The current visual preview follows the user's attached oil-painted old-man reference and cold mist palette. The underlying paper boutique styling remains intact, with the preview colors/layout isolated in `src/app/mist-theme.css`. Original CLO product renders retain their baked-in grey/olive backgrounds and their complete garment framing. Product pixels were not retouched, generated or recolored. See [mist-oil-preview.md](mist-oil-preview.md). The [paper boutique](fashion-boutique-design.md) and Apple Store documents describe earlier versions.
