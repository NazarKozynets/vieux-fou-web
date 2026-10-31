# Assets and licenses

The frontend refactor preserves the existing local files in `public/`, including the Vieux Fou wordmark/monogram, favicon and original CLO-derived WebP garment renders under `public/images/clo`. These are project-provided brand materials; this repository does not grant a new license to brand artwork or claim ownership of user-supplied originals. Source Desktop/CLO files are outside this repository and were not modified.

The older local PNG campaign/product assets under `public/images` are retained for compatibility and provenance. No remote image hotlinks, new generated raster assets, stock-photo downloads or replacement brand marks were introduced by this refactor.

Font assets are bundled locally through Fontsource; the existing SIL Open Font License files remain available at:

- `public/EB-Garamond-LICENSE.txt`
- `public/Manrope-LICENSE.txt`
- `public/Oswald-LICENSE.txt`

The current storefront uses Manrope. The old Garamond/Oswald license files are retained as provenance; these font packages are no longer bundled. Lucide icons come from the declared `lucide-react` dependency; its package contains its license. Other dependencies retain their package licenses. No customer orders, subscriber emails, database files, secrets or private environment settings belong in this client repository.

Current design follows the user's plain marketplace direction: white/light-grey surfaces, dark text, Manrope interface type, compact logo/search header, filters and a product grid. Oxblood `#54252f` remains the brand accent. The source wordmark/monogram and CLO image URLs are preserved; the editorial campaign/atelier layout and decorative copy were removed.
