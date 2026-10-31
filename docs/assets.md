# Assets and licenses

The frontend refactor preserves the existing local files in `public/`, including the Vieux Fou wordmark/monogram, favicon and original CLO-derived WebP garment renders under `public/images/clo`. These are project-provided brand materials; this repository does not grant a new license to brand artwork or claim ownership of user-supplied originals. Source Desktop/CLO files are outside this repository and were not modified.

The older local PNG campaign/product assets under `public/images` are retained for compatibility and provenance. No remote image hotlinks, new generated raster assets, stock-photo downloads or replacement brand marks were introduced by this refactor.

Font assets are bundled locally through Fontsource; the existing SIL Open Font License files remain available at:

- `public/EB-Garamond-LICENSE.txt`
- `public/Manrope-LICENSE.txt`
- `public/Oswald-LICENSE.txt`

The current storefront uses EB Garamond and Manrope. Lucide icons come from the declared `lucide-react` dependency; its package contains its license. Other dependencies retain their package licenses. No customer orders, subscriber emails, database files, secrets or private environment settings belong in this client repository.

Design preservation: parchment `#f3efe6`, oxblood `#54252f`, ink `#28231f`, Manrope body/labels and EB Garamond display text; editorial campaign/atelier layout, sharp controls and restrained functional transitions. The existing stylesheet rules, classes and image paths remain unchanged.
