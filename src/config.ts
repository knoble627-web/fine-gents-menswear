/**
 * Everything you would change for your own store lives here: the brand,
 * the pieces on the rail, the lookbook and the footer.
 *
 * Garment pictures: public/img/<id>-front.webp and <id>-back.webp, all cut
 * out on ONE shared frame (760 × 917, hanger hook at the top centre) so the
 * front and back line up when the garment turns around. See README.
 */

export const BRAND = {
  name: "Fine Gents MensWear",
  /** the short form used for the giant letters (footer, workshop zoom) */
  mark: "FINE GENTS",
  season: "Autumn 26",
  currency: "KSh ",
  freeShippingOver: 10000,
  nav: ["Rail", "Lookbook", "Studio"],
};

/** 3800 → "KSh 3,800" */
export const money = (n: number) => `${BRAND.currency}${n.toLocaleString("en-US")}`;

/**
 * Pictures that live in public/img of THIS project. Any file not listed here
 * is still loaded from the demo's hosted pictures, so the site always runs.
 * When you add your own picture, put it in public/img and add its name here.
 */
export const LOCAL_IMAGES = [
  "s1-front.webp", "s1-back.webp",
  "s2-front.webp", "s2-back.webp",
  "s3-front.webp", "s3-back.webp",
  "s4-front.webp", "s4-back.webp",
  "s5-front.webp", "s5-back.webp",
  "s6-front.webp", "s6-back.webp",
  "s7-front.webp", "s7-back.webp",
  "s8-front.webp", "s8-back.webp",
  "strip-s1.webp",
  "strip-s2.webp",
  "strip-s3.webp",
  "strip-s4.webp",
  "strip-s5.webp",
  "strip-s6.webp",
  "strip-s7.webp",
  "strip-s8.webp",
  "s1-flat.webp", "wear-s1.webp",
  "s2-flat.webp", "wear-s2.webp",
  "s3-flat.webp", "wear-s3.webp",
  "s4-flat.webp", "wear-s4.webp",
  "s5-flat.webp", "wear-s5.webp",
  "s6-flat.webp", "wear-s6.webp",
  "s7-flat.webp", "wear-s7.webp",
  "s8-flat.webp", "wear-s8.webp",
];

export type Piece = {
  id: string;
  name: string;
  colour: string;
  kind: string;
  price: number;
  /** the room colour behind the piece when it is open */
  tint: string;
  fabric: string;
  fit: string;
  made: string;
  blurb: string;
  sizes: string[];
  soldOut?: string[];
  /** true once public/img/wear-<id>.webp (the model wearing it) and <id>-flat.webp exist: it then joins "Try it on" */
  tryOn?: boolean;
  /** true: not on the hero rail. Keep these LAST in PIECES. */
  offRail?: boolean;
};

const SIZES = ["XS", "S", "M", "L", "XL"];

export const PIECES: Piece[] = [
  { id: "s1", name: "Zip Shacket", colour: "Camel", kind: "Shacket", price: 5200, tint: "#dbd2c8", fabric: "Textured cotton blend", fit: "Regular, hip length", made: "Kenya", sizes: SIZES, tryOn: true,
    blurb: "A zip-front shacket in a warm camel weave, with a back yoke and two big patch pockets. Wear it as a jacket or a heavy shirt." },
  { id: "s2", name: "Chore Shacket", colour: "Espresso", kind: "Shacket", price: 5800, tint: "#c4bdb5", fabric: "Brushed cotton twill", fit: "Relaxed, room for a layer", made: "Kenya", sizes: SIZES, tryOn: true,
    blurb: "A dark espresso shacket with flap chest pockets and a hidden placket. It sits easily over a tee or a knit." },
  { id: "s3", name: "Utility Shacket", colour: "Black", kind: "Shacket", price: 5500, tint: "#c1beb9", fabric: "Heavy cotton twill", fit: "Regular, button front", made: "Kenya", sizes: SIZES, tryOn: true,
    blurb: "A black shacket with twin flap pockets and a plain button front. Open over a white tee, buttoned to the collar, either works." },
  { id: "s4", name: "Button Shacket", colour: "Sand", kind: "Shacket", price: 4800, tint: "#e3dbcc", fabric: "Soft cotton", fit: "Boxy, cropped", made: "Kenya", sizes: SIZES, tryOn: true,
    blurb: "A sand-coloured shacket with pearl buttons and two flap pockets. A lighter layer for warm days that turn cool by evening." },
  { id: "s5", name: "Field Shacket", colour: "Sage", kind: "Shacket", price: 5600, tint: "#d3d2cb", fabric: "Soft brushed cotton", fit: "Regular, two chest pockets", made: "Kenya", sizes: SIZES, tryOn: true,
    blurb: "A muted sage shacket with big patch pockets and dark buttons. The easy one to wear with almost everything." },
  { id: "s6", name: "Heather Shacket", colour: "Stone Grey", kind: "Shacket", price: 5400, tint: "#e1ded7", fabric: "Wool-look heather blend", fit: "Relaxed, drops at the hip", made: "Kenya", sizes: SIZES, tryOn: true,
    blurb: "A pale heather-grey shacket with a soft, textured face and flap pockets. A quiet layer that goes with anything." },
  { id: "s7", name: "Script Shacket", colour: "Black", kind: "Shacket", price: 6200, tint: "#c1beb8", fabric: "Dense cotton twill, embroidered", fit: "Regular, zip front", made: "Kenya", sizes: SIZES, tryOn: true,
    blurb: "A black zip shacket with flap pockets and a hand-lettered script on the chest. Minimal everywhere except the one detail." },
  { id: "s8", name: "Script Shacket", colour: "Taupe", kind: "Shacket", price: 6200, tint: "#d5cfc6", fabric: "Dense cotton twill, embroidered", fit: "Regular, zip front", made: "Kenya", sizes: SIZES, tryOn: true,
    blurb: "The same zip shacket in taupe: flap pockets, a clean collar and the script embroidered on the chest." },
];

/** the pieces hanging on the hero rail and the closing rail */
export const RAIL = PIECES.filter((p) => !p.offRail);

export const HERO = {
  /** the headline under the rail: plain, then italic */
  title: ["The Autumn", "Rail"],
  line: "Eight shackets, one rail. Take one off.",
};

/**
 * Try it on: the model in every piece that has `tryOn: true`.
 * public/img/wear-<id>.webp, all cut out on one 500 x 1402 frame so he
 * stands in exactly the same place. The pieces that fly onto him are
 * public/img/<id>-flat.webp.
 *
 * collar: where his collar sits, as a fraction of the picture height.
 * chest: how tall a piece is once it lands on him, as a fraction of the
 * picture height divided by how tall it is on its own picture.
 */
export const TRY_ON = {
  eyebrow: "Try it on",
  title: ["One man,", "eight shackets."],
  body: "Scroll, and the next shacket comes off the rail and onto him. Same trousers, same trainers; only the top layer changes.",
  collar: 0.1462,
  chest: 0.3745,
};

/**
 * The collection: the eight model photographs arrive as a stacked deck, fan
 * out, then settle into a grid. Each is a public/img picture (4:5) and the
 * piece it opens. Swap `image` to change a photograph.
 */
export const COLLECTION = {
  title: ["The whole", "collection."],
  items: [
    { image: "strip-s1.webp", piece: "s1" },
    { image: "strip-s2.webp", piece: "s2" },
    { image: "strip-s3.webp", piece: "s3" },
    { image: "strip-s4.webp", piece: "s4" },
    { image: "strip-s5.webp", piece: "s5" },
    { image: "strip-s6.webp", piece: "s6" },
    { image: "strip-s7.webp", piece: "s7" },
    { image: "strip-s8.webp", piece: "s8" },
  ] as { image: string; piece: string }[],
};

/** the workshop picture that opens up and pulls back as you scroll */
export const STUDIO = {
  image: "studio.webp",
  /** the point the picture zooms out from, as fractions of its width and height */
  focus: { x: 0.42, y: 0.3 },
  title: ["Cut once.", "Worn for years."],
  body: "Every piece starts on this table: a paper pattern, a bolt of cloth and a pair of shears. We make a few hundred at a time and mend them for as long as you wear them.",
};

/** the photo strip that slides sideways */
export const STRIP = {
  eyebrow: "Out in it",
  title: ["Clothes for", "ordinary days."],
  items: [
    { image: "strip-s1.webp", caption: "A slow morning", piece: "s1" },
    { image: "strip-s2.webp", caption: "After the rain", piece: "s2" },
    { image: "strip-s3.webp", caption: "On the early train", piece: "s3" },
    { image: "strip-s4.webp", caption: "Market day", piece: "s4" },
    { image: "strip-s5.webp", caption: "On the coast path", piece: "s5" },
    { image: "strip-s6.webp", caption: "A cool evening", piece: "s6" },
    { image: "strip-s7.webp", caption: "Late at the garage", piece: "s7" },
    { image: "strip-s8.webp", caption: "In the courtyard", piece: "s8" },
  ] as { image: string; caption: string; piece: string | null }[],
};

export const LOOKBOOK = {
  eyebrow: "Lookbook — 01",
  title: ["Worn,", "not styled."],
  body: "A shacket over a plain tee is the outfit we keep reaching for, from cool mornings to late evenings. So it is the one we photographed.",
  /** the piece shown beside the photograph */
  feature: "s5",
};

export const PROMISES = [
  { n: "01", title: "Made in small runs", body: "Every piece is cut in batches of a few hundred, in workshops we have visited." },
  { n: "02", title: "Repairs for life", body: "Send it back with a broken button or a torn seam and we fix it for free." },
  { n: "03", title: "Returns in 30 days", body: "Try it at home. If it hangs wrong, send it back and we refund you." },
];

export const FOOTER = {
  /** the closing rail: every piece hangs here once more */
  railLine: "That's the whole rail",
  newsTitle: ["Hear when the", "rail changes."],
  newsBody: "One letter a season. New pieces, the workshops behind them, nothing else.",
  /** the giant name at the very bottom is filled with this picture */
  markImage: "strip-5.webp",
  columns: [
    { title: "Shop", links: ["Shackets", "Zip", "Button", "New in"] },
    { title: "Studio", links: ["About", "Workshops", "Journal", "Stockists"] },
    { title: "Help", links: ["Shipping", "Returns", "Repairs", "Contact"] },
  ],
  visit: { title: "Visit", lines: ["The studio, Nairobi", "Thursday to Saturday", "11:00 – 19:00"] },
  social: ["Instagram", "Pinterest", "Journal"],
  note: "Fine Gents MensWear is a demo brand. Clothing, names and prices are placeholders.",
};
