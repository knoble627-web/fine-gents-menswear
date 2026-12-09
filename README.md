# Fine Gents MensWear — Shacket edition

Next.js 16 + gsap.

    npm install
    npm run dev      # http://localhost:3000
    npm run build

Deploy: push to GitHub, import the repo in Netlify (build command `npm run build`).

## What is in this version
- The eight catalogue pieces are your eight shackets (`s1`..`s8`). Pictures: `public/img/s<N>-front.webp` and `s<N>-back.webp`, all on one 760x917 frame with the hanger hook at the top centre.
- The suit pieces and the suit model photo are removed. "Try it on" is back, using the template's model photographed in each shacket (`public/img/wear-s<N>.webp`, cut out and aligned on one 500x1402 frame; the pieces that fly onto him are `s<N>-flat.webp`). The lookbook uses the original template photo again.
- Prices are in KSh and are placeholders. Names, colours, fabric, fit and descriptions are placeholders too: edit them in `src/config.ts`.

## The collection ("The whole collection")
Replaces the old street-picture section. The eight model photographs (`strip-s<N>.webp`, 4:5) arrive as a stacked deck while the section slides in, fan out as you scroll, then deal into a grid; a settled card opens its piece. Change the photographs and the pieces they open in `COLLECTION` in `src/config.ts`.
All the geometry is in `src/components/hale/collection-layout.ts` (plain numbers, no DOM). The fan is fitted to the screen there: it picks the largest card whose fan, counting every rotated corner, stays inside the stage margins, so it fits at any window size.

## Placeholders to replace
- Back views (`s<N>-back.webp`) are generated from the front photos (same shape, plain fabric, seam lines). Replace them with real back photos cut out on the same frame.
- Workshop and lookbook photographs are still the template's. They show other clothes, so they carry no product links. Replace them by putting your file in `public/img/` with the same name and adding the name to `LOCAL_IMAGES` in `src/config.ts`.
