# Fine Gents MensWear — Shacket edition

Next.js 16 + gsap.

    npm install
    npm run dev      # http://localhost:3000
    npm run build

Deploy: push to GitHub, import the repo in Netlify (build command `npm run build`).

## What is in this version
- The eight catalogue pieces are your eight shackets (`s1`..`s8`). Pictures: `public/img/s<N>-front.webp` and `s<N>-back.webp`, all on one 760x917 frame with the hanger hook at the top centre.
- The suit pieces, the suit model photo and the "Try it on" section are removed. The lookbook uses the original template photo again.
- Prices are in KSh and are placeholders. Names, colours, fabric, fit and descriptions are placeholders too: edit them in `src/config.ts`.

## Placeholders to replace
- Back views (`s<N>-back.webp`) are generated from the front photos (same shape, plain fabric, seam lines). Replace them with real back photos cut out on the same frame.
- Street, workshop, strip and lookbook photographs are still the template's. They show other clothes, so they carry no product links. Replace them by putting your file in `public/img/` with the same name and adding the name to `LOCAL_IMAGES` in `src/config.ts`.
