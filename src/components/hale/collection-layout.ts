/**
 * The geometry of the collection: where each of the eight cards sits as a
 * stacked deck, as a fan and as a grid. Pure numbers, no DOM, so the fit can
 * be tested at any screen size (see README).
 *
 * Everything is in stage pixels, measured from the top left of the pinned
 * stage. A "box" is a card's CENTRE, its swing in degrees and its scale.
 */

/** card width / height: the photographs are 4:5 */
export const ASPECT = 0.8;

export type Box = { x: number; y: number; r: number; s: number };
export type Rect = { left: number; top: number; right: number; bottom: number };

export type CollectionLayout = {
  stage: { w: number; h: number };
  /** the size of one card element: the fan size, which is the largest it ever is, so scaling down stays sharp */
  cw: number;
  ch: number;
  /** each card as a stack, as a fan and as a grid */
  deck: Box[];
  fan: Box[];
  grid: Box[];
  /** the fan is a hand of cards swung round one pivot below the stack */
  pivot: { x: number; y: number };
  radius: number;
  angles: number[];
  /** the room the fan had to fit in, and the box it really takes (the cards' rotated corners) */
  safe: Rect;
  bounds: Rect;
  /** the grid: columns, rows and the size of one card in it */
  cols: number;
  rows: number;
  gridCard: { w: number; h: number };
  /** the left edge of the grid: the title lines up with it */
  gridLeft: number;
};

type Input = {
  w: number;
  h: number;
  n: number;
  /** the bottom of the title, measured from the top of the stage */
  titleBottom: number;
};

const rad = (d: number) => (d * Math.PI) / 180;
/** a repeatable "random" number in -1 … 1, so the deck looks hand-stacked but never changes between renders */
export const rnd = (i: number, k: number) => (Math.abs(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1) * 2 - 1;

/** the box taken by `angles.length` cards of height `ch`, swung round a pivot at (0, 0) at distance `ch * k` */
export function fanBounds(ch: number, angles: number[], k: number): Rect {
  const cw = ch * ASPECT, D = ch * k;
  const r: Rect = { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity };
  for (const a of angles) {
    const th = rad(a), s = Math.sin(th), c = Math.cos(th);
    const cx = D * s, cy = -D * c;
    for (const [px, py] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const vx = (px * cw) / 2, vy = (py * ch) / 2;
      const x = cx + vx * c - vy * s, y = cy + vx * s + vy * c;
      r.left = Math.min(r.left, x); r.right = Math.max(r.right, x);
      r.top = Math.min(r.top, y); r.bottom = Math.max(r.bottom, y);
    }
  }
  return r;
}

export function layoutCollection({ w, h, n, titleBottom }: Input): CollectionLayout {
  const phone = w < 760;
  const pad = Math.max(18, Math.min(52, w * 0.034));
  const header = phone ? 64 : 76;

  /* ── the fan ──
   * Fitted to the room under the header: the largest card whose fan (every
   * rotated corner of every card) still sits inside the stage margins. */
  const safe: Rect = { left: pad, top: header + 12, right: w - pad, bottom: h - pad };
  const spread = phone ? 15 : 42; // degrees either side of straight up
  const k = phone ? 1.7 : 1.2;    // card centre distance from the pivot, in card heights
  const angles = Array.from({ length: n }, (_, i) => (n === 1 ? 0 : -spread + (2 * spread * i) / (n - 1)));
  const safeW = safe.right - safe.left, safeH = safe.bottom - safe.top;
  let lo = 0, hi = h * 0.6;
  for (let it = 0; it < 40; it++) {
    const mid = (lo + hi) / 2, b = fanBounds(mid, angles, k);
    if (b.right - b.left <= safeW && b.bottom - b.top <= safeH) lo = mid; else hi = mid;
  }
  const fanH = lo;
  const raw = fanBounds(fanH, angles, k);
  // centre the fan in the room
  const pivot = {
    x: (safe.left + safe.right) / 2 - (raw.left + raw.right) / 2,
    y: (safe.top + safe.bottom) / 2 - (raw.top + raw.bottom) / 2,
  };
  const bounds: Rect = { left: raw.left + pivot.x, right: raw.right + pivot.x, top: raw.top + pivot.y, bottom: raw.bottom + pivot.y };
  const radius = fanH * k;

  /* ── the grid ──
   * Under the title. Tries every row length that divides the cards evenly
   * (8 → 2, 4 or 8 across) and keeps the one that makes the cards biggest. */
  const gap = Math.max(10, Math.min(20, w * 0.012));
  const gridTop = titleBottom + 22, gridBottom = h - pad;
  const availW = w - pad * 2, availH = gridBottom - gridTop;
  const capH = 30; // the name and price under each card
  let cols = 1, gw = 0;
  for (let c = 1; c <= n; c++) {
    if (n % c) continue;
    const rows = n / c;
    const cw = Math.min((availW - (c - 1) * gap) / c, ((availH - (rows - 1) * gap - rows * capH) / rows) * ASPECT);
    if (cw > gw) { gw = cw; cols = c; }
  }
  gw = Math.max(gw, 40);
  const gh = gw / ASPECT, rows = Math.ceil(n / cols);
  const blockW = cols * gw + (cols - 1) * gap, blockH = rows * (gh + capH) + (rows - 1) * gap;
  const left = (w - blockW) / 2, top = gridTop + Math.max(0, (availH - blockH) / 2);

  // one element size for all three states: the biggest, so nothing is ever scaled UP and blurred
  const ch = Math.max(fanH, gh), cw = ch * ASPECT;

  const deck: Box[] = [], fan: Box[] = [], grid: Box[] = [];
  for (let i = 0; i < n; i++) {
    const th = rad(angles[i]);
    // the stack is the fan with every card at 0°: the cards swing out from where they lie
    deck.push({
      x: pivot.x + rnd(i, 3) * cw * 0.02,
      y: pivot.y - radius + rnd(i, 4) * ch * 0.012,
      r: rnd(i, 5) * 3.2,
      s: fanH / ch,
    });
    fan.push({ x: pivot.x + radius * Math.sin(th), y: pivot.y - radius * Math.cos(th), r: angles[i], s: fanH / ch });
    grid.push({
      x: left + (i % cols) * (gw + gap) + gw / 2,
      y: top + Math.floor(i / cols) * (gh + capH + gap) + gh / 2,
      r: 0,
      s: gh / ch,
    });
  }
  return { stage: { w, h }, cw, ch, deck, fan, grid, pivot, radius, angles, safe, bounds, cols, rows, gridCard: { w: gw, h: gh }, gridLeft: left };
}
