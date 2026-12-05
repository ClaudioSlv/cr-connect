# Visual injection handbook

Published on the Cloudflare CR Connect Worker at `/app/biblioteca/injecao` on 2026-12-05.

## Contents

- `injecao-index.json`: all 48 guide numbers, original table-of-contents titles and systems, and 76 expanded DTC identifiers.
- `visual-library.mjs`: private index, filtering, individual guide pages and image delivery; entry link on the existing Library screen.
- `visual-library.test.mjs`: `node --test cloudflare-library/visual-library.test.mjs`.

Original visual pages were rendered from PDF pages 6 through 53 to 1190 × 1786 WebP images, quality 84, preserving illustrations and reference tables. No OCR-generated diagnostic instructions were introduced. Images are stored in the private Workers KV namespace `cr-connect-biblioteca-visual` (id `9b9fc6c58131458baa9cc4402731573a`), keys `injecao-01.webp` through `injecao-48.webp`.

## Deployment

The production Worker includes D1 and authentication changes beyond this repository's Next.js source. The feature was deployed as a thin entrypoint around the original production bundle, retaining all its modules and static assets; it does not replace that bundle with this repository's older source.

The uploaded entrypoint `cr-visual-entry.js` imports the original application from `./index.js`, imports `createVisualLibrary` from `./cr-visual-library.js`, embeds the index array, and exports `createVisualLibrary(app, guides)`. The Worker has KV binding `CR_VISUAL_GUIDES` for the namespace above. The original `DB`, static assets, plain-text settings and secret bindings were preserved.

Future deployments must preserve or rebuild this entrypoint and binding, or migrate these routes into the app source before replacing the entire bundle. Keep all existing application code and assets. Module types are `application/javascript+module` for JavaScript and `text/plain` for existing text/JSON/CSS modules; the API rejects `application/json` as a Worker module type.

All handbook and image requests first call the application's existing `/app` authentication/workshop gate with incoming cookies. Redirects and errors are returned unchanged. No public storage URL is exposed. Cookie refresh headers are forwarded. The library link is inserted after client hydration without altering React-managed markup.

## Validation

Four tests pass for catalogue completeness/ranges, login protection including images, authenticated page/image handling and existing API passthrough. All 48 asset keys were verified. Browser navigation to the production Library redirects to the existing login screen when signed out; authenticated browser verification still requires a signed-in user session.
