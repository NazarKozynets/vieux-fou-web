# Assets and licenses

The frontend refactor preserves the existing local files in `public/`, including the Vieux Fou wordmark/monogram, favicon and original CLO-derived WebP garment renders under `public/images/clo`. These are project-provided brand materials; this repository does not grant a new license to brand artwork or claim ownership of user-supplied originals. Source Desktop/CLO files are outside this repository and were not modified.

The older local PNG campaign/product assets under `public/images` are retained for compatibility and provenance. No remote image hotlinks, new generated raster assets, stock-photo downloads or replacement brand marks were introduced by this refactor.

Font assets are bundled locally through Fontsource; the existing SIL Open Font License files remain available at:

- `public/EB-Garamond-LICENSE.txt`
- `public/Manrope-LICENSE.txt`
- `public/Oswald-LICENSE.txt`

The current Apple Store inspired storefront uses the operating system's font stack (Apple system font where available, Segoe UI on Windows). The old Manrope/Garamond/Oswald license files are retained as provenance; these font packages are no longer bundled. No Apple font files or artwork were copied. Lucide icons come from the declared `lucide-react` dependency; its package contains its license. Other dependencies retain their package licenses. No customer orders, subscriber emails, database files, secrets or private environment settings belong in this client repository.

Current design follows the user's Apple Store reference: neutral white/light-grey surfaces, large system typography, a thin navigation bar, expandable search/filters, rounded product cards and blue controls. The source wordmark/monogram and CLO image URLs are preserved. Product names remain plain Russian; there are no editorial slogans or invented offers. See [apple-store-design.md](apple-store-design.md).
