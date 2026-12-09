"use client";

import { useEffect, useId, useRef } from "react";
import { BRAND, COLLECTION, PIECES, STRIP, STUDIO, TRY_ON, money } from "../../config";
import { img } from "./rail";
import { layoutCollection, rnd, type CollectionLayout } from "./collection-layout";


type View = (i: number, el: HTMLElement | null) => void;

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => { t = clamp(t); return t * t * (3 - 2 * t); };
const ease = (t: number) => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const byId = (id: string) => PIECES.findIndex((p) => p.id === id);

/** the pieces the model can wear: the ones flagged tryOn in config.ts */
const TRY = PIECES.filter((p) => p.tryOn);

/**
 * Runs `draw(progress)` every frame while the section is near the screen.
 * progress goes 0 → 1 while the section's sticky stage is pinned.
 */
function useScene(ref: React.RefObject<HTMLElement | null>, draw: (p: number, now: number) => void, setup?: () => void) {
  const fn = useRef(draw);
  const init = useRef(setup);
  useEffect(() => { fn.current = draw; init.current = setup; });
  useEffect(() => {
    const el = ref.current!;
    let raf = 0, on = false;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const r = el.getBoundingClientRect();
      const span = r.height - innerHeight;
      fn.current(span > 0 ? clamp(-r.top / span) : clamp(1 - r.bottom / (innerHeight + r.height)), now);
    };
    const onResize = () => init.current?.();
    init.current?.();
    addEventListener("resize", onResize);
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !on) { on = true; raf = requestAnimationFrame(loop); }
      else if (!e.isIntersecting && on) { on = false; cancelAnimationFrame(raf); }
    }, { rootMargin: "200px 0px" });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); removeEventListener("resize", onResize); };
  }, [ref]);
}

const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ───────────────────────── Try it on ─────────────────────────
 * The model stands in the middle. The next piece waits faintly on the right,
 * the last one faintly on the left. Scrolling flies the next piece onto him
 * while his picture changes from the collar down. Only pieces flagged
 * `tryOn` in config.ts take part (they need a wear-<id> and <id>-flat picture). */
export function TryOn({ onView }: { onView: View }) {
  return TRY.length > 1 ? <TryOnScene onView={onView} /> : null;
}

function TryOnScene({ onView }: { onView: View }) {
  const N = TRY.length;
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const fig = useRef<HTMLDivElement>(null);
  const wears = useRef<(HTMLImageElement | null)[]>([]);
  const hangs = useRef<(HTMLImageElement | null)[]>([]);
  const info = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLLIElement | null)[]>([]);
  const active = useRef(0);
  const g = useRef({ w: 0, h: 0, H: 0, top: 0, cx: 0, R: 0, Hg: 0, gTop: 0, body: { y: 0, s: 0.46 } });
  const sm = useRef(0);

  const setup = () => {
    const w = stage.current!.clientWidth, h = stage.current!.clientHeight, phone = w < 760;
    const H = phone ? Math.min(h * 0.6, 560) : Math.min(h * 0.84, 920);
    const top = phone ? h * 0.27 : h - h * 0.05 - H;
    const Hg = H * (phone ? 0.42 : 0.5);
    const gTop = top + H * 0.08;
    // on his body the hanger picture shrinks to his chest and its collar meets his collar
    const s = (H * TRY_ON.chest) / Hg;
    g.current = { w, h, H, top, cx: w / 2, R: phone ? w * 0.4 : Math.min(w * 0.27, H * 0.78), Hg, gTop, body: { y: top + H * TRY_ON.collar - (gTop + Hg * 0.04), s } };
    const f = fig.current!;
    Object.assign(f.style, { height: `${H}px`, width: `${(H * 500) / 1402}px`, top: `${top}px` });
    const gw = Hg * (760 / 917);
    hangs.current.forEach((el) => el && Object.assign(el.style, { width: `${gw}px`, height: `${Hg}px`, left: `${w / 2 - gw * 0.493}px`, top: `${gTop}px` }));
  };

  const show = (k: number) => {
    if (k === active.current) return;
    active.current = k;
    const p = TRY[k];
    const el = info.current!;
    el.classList.remove("is-in"); void el.offsetWidth;
    el.querySelector("[data-n]")!.textContent = `${String(k + 1).padStart(2, "0")} / ${String(N).padStart(2, "0")}`;
    el.querySelector("[data-name]")!.textContent = p.name;
    el.querySelector("[data-colour]")!.textContent = `in ${p.colour}`;
    el.querySelector("[data-price]")!.textContent = money(p.price);
    el.classList.add("is-in");
    items.current.forEach((li, i) => li?.classList.toggle("is-on", i === k));
  };

  useScene(section, (p) => {
    const G = g.current;
    const raw = p * (N - 1);
    sm.current = reduced() ? raw : sm.current + (raw - sm.current) * 0.12;
    const r = sm.current;
    const k = Math.min(N - 2, Math.floor(r));
    // each piece holds still while you read it, then changes in the back 60% of its step
    const t = smooth((r - k - 0.25) / 0.6);
    const pe = k + t;
    wears.current.forEach((el, i) => {
      if (!el) return;
      if (i === k) { el.style.opacity = "1"; el.style.zIndex = "1"; el.style.maskImage = el.style.webkitMaskImage = "none"; }
      else if (i === k + 1) {
        // he changes only once the piece has nearly reached him
        const w = smooth((t - 0.4) / 0.6);
        const m = `linear-gradient(180deg, #000 ${w * 125 - 25}%, transparent ${w * 125}%)`;
        el.style.opacity = w > 0 ? "1" : "0"; el.style.zIndex = "2"; el.style.maskImage = el.style.webkitMaskImage = m;
      } else el.style.opacity = "0";
    });
    hangs.current.forEach((el, i) => {
      if (!el) return;
      const d = i - pe, a = Math.abs(d), side = Math.sign(d) || 1, u = Math.min(1, a);
      let op: number;
      if (a >= 1) op = 0.2 * clamp(2 - a);
      else if (d > 0) op = d > 0.5 ? lerp(0.2, 1, (1 - d) / 0.5) : clamp((d - 0.02) / 0.3);
      else op = clamp((a - 0.25) / 0.75) * 0.2;
      const x = side * (a <= 1 ? G.R * a : G.R + (a - 1) * G.R * 0.5);
      const y = lerp(G.body.y, 0, u);
      const s = lerp(G.body.s, 1, u);
      const tilt = d > 0 && d < 1 ? Math.sin(d * Math.PI) * -7 : 0;
      el.style.opacity = String(op);
      el.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${s}) rotate(${tilt}deg)`;
    });
    show(t > 0.6 ? k + 1 : k);
  }, setup);

  return (
    <section ref={section} className="to" style={{ height: `${100 + (N - 1) * 75}svh` }} aria-label="Try it on">
      <div ref={stage} className="to-stage">
        <div className="to-copy">
          <p className="eyebrow">{TRY_ON.eyebrow}</p>
          <h2>{TRY_ON.title[0]} <em>{TRY_ON.title[1]}</em></h2>
          <p>{TRY_ON.body}</p>
        </div>
        {TRY.map((p, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={p.id} ref={(el) => { hangs.current[i] = el; }} className="to-hang" src={img(`${p.id}-flat.webp`)} alt="" aria-hidden />
        ))}
        <div ref={fig} className="to-fig">
          {TRY.map((p, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={p.id} ref={(el) => { wears.current[i] = el; }} className="to-wear" src={img(`wear-${p.id}.webp`)} alt={`The model wearing the ${p.name} in ${p.colour}`} loading={i < 2 ? "eager" : "lazy"} style={{ opacity: i === 0 ? 1 : 0 }} />
          ))}
          <i className="to-floor" aria-hidden />
        </div>
        <div ref={info} className="to-info is-in">
          <span data-n>01 / {String(N).padStart(2, "0")}</span>
          <b data-name>{TRY[0].name}</b>
          <em data-colour>in {TRY[0].colour}</em>
          <span className="to-buy">
            <span data-price>{money(TRY[0].price)}</span>
            <button type="button" onClick={() => onView(byId(TRY[active.current].id), null)}>View piece</button>
          </span>
        </div>
        <ol className="to-index" aria-hidden>
          {TRY.map((p, i) => <li key={p.id} ref={(el) => { items.current[i] = el; }} className={i === 0 ? "is-on" : ""}><span>{String(i + 1).padStart(2, "0")}</span>{p.name}</li>)}
        </ol>
      </div>
    </section>
  );
}


/* ───────────────────────── Collection ─────────────────────────
 * The eight model photographs. They land one by one on a stack as the
 * section slides in; scrolling then swings them out into a fan, and finally
 * deals each one into its place in a grid. The geometry (and the check that
 * the fan fits the screen) lives in collection-layout.ts. */
const SHOTS = COLLECTION.items;

export function Collection({ onView }: { onView: View }) {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const cards = useRef<(HTMLButtonElement | null)[]>([]);
  const tags = useRef<(HTMLSpanElement | null)[]>([]);
  const lay = useRef<CollectionLayout | null>(null);
  /** whether the cards can be opened yet (null: not decided), so the DOM is only touched when it changes */
  const live = useRef<boolean | null>(null);

  const setup = () => {
    const st = stage.current!, t = title.current!;
    const L = layoutCollection({ w: st.clientWidth, h: st.clientHeight, n: SHOTS.length, titleBottom: t.offsetTop + t.offsetHeight });
    lay.current = L;
    t.style.left = `${L.gridLeft}px`;
    cards.current.forEach((c) => { if (c) { c.style.width = `${L.cw}px`; c.style.height = `${L.ch}px`; } });
    // the name and price sit under each card's place in the grid
    tags.current.forEach((el, i) => {
      if (!el) return;
      const g = L.grid[i], w = L.cw * g.s;
      Object.assign(el.style, { left: `${g.x - w / 2}px`, top: `${g.y + (L.ch * g.s) / 2 + 9}px`, width: `${w}px` });
    });
    live.current = null;
  };

  useEffect(() => { document.fonts?.ready.then(() => setup()); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useScene(section, (p) => {
    const L = lay.current;
    if (!L) return;
    const still = reduced();
    // arriving happens while the stage slides up into view (before it pins); fanning and dealing happen while it is pinned
    const enter = still ? 1 : clamp(1 - section.current!.getBoundingClientRect().top / innerHeight);
    const f = still ? 1 : ease((p - 0.06) / 0.3);
    const n = SHOTS.length;
    for (let i = 0; i < n; i++) {
      const el = cards.current[i];
      if (!el) continue;
      const dk = L.deck[i], gr = L.grid[i];
      // 1 · swing out of the stack: the card turns about the pivot from straight up to its place in the fan
      const th = (L.angles[i] * f * Math.PI) / 180;
      let x = L.pivot.x + L.radius * Math.sin(th) + (dk.x - L.pivot.x) * (1 - f);
      let y = L.pivot.y - L.radius * Math.cos(th) + (dk.y - (L.pivot.y - L.radius)) * (1 - f);
      let r = L.angles[i] * f + dk.r * (1 - f);
      let s = dk.s;
      // 2 · deal into the grid, one after another
      const g = still ? 1 : ease((p - 0.46 - i * 0.025) / 0.25);
      x = lerp(x, gr.x, g); y = lerp(y, gr.y, g); r = lerp(r, gr.r, g); s = lerp(s, gr.s, g);
      // 3 · arrive: each card slides up from below onto the stack, a little after the one before
      const a = still ? 1 : ease((enter - 0.3 - i * 0.055) / 0.3);
      x = lerp(dk.x + rnd(i, 1) * L.stage.w * 0.08, x, a);
      y = lerp(L.stage.h + L.ch * 0.6, y, a);
      r = lerp(rnd(i, 2) * 24, r, a);
      el.style.transform = `translate3d(${x - L.cw / 2}px, ${y - L.ch / 2}px, 0) rotate(${r}deg) scale(${s})`;
      el.style.opacity = String(clamp(a * 4));
      const tag = tags.current[i];
      if (tag) tag.style.opacity = String(smooth((g - 0.55) / 0.45));
    }
    const t = still ? 1 : smooth((p - 0.72) / 0.16);
    title.current!.style.opacity = String(t);
    title.current!.style.transform = `translateY(${(1 - t) * 24}px)`;
    // only a settled grid can be opened: a card in the stack or the fan is just a picture
    const on = still || p > 0.88;
    if (live.current !== on) {
      live.current = on;
      cards.current.forEach((c) => { if (c) c.inert = !on; });
    }
  }, setup);

  return (
    <section ref={section} className="co" aria-label="The collection">
      <div ref={stage} className="co-stage">
        <h2 ref={title} className="co-title">{COLLECTION.title[0]}<br /><em>{COLLECTION.title[1]}</em></h2>
        {SHOTS.map((it, i) => {
          const pi = byId(it.piece), p = PIECES[pi];
          return (
            <button
              key={it.image}
              ref={(el) => { cards.current[i] = el; }}
              type="button"
              className="co-card"
              inert
              style={{ zIndex: i + 1 }}
              aria-label={`${p.name}, ${p.colour}. View piece`}
              onClick={(e) => onView(pi, e.currentTarget.querySelector("img"))}
            >
              <span className="co-pic">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img(it.image)} alt={`A model in the ${p.colour.toLowerCase()} ${p.name}`} draggable={false} />
              </span>
            </button>
          );
        })}
        {SHOTS.map((it, i) => {
          const p = PIECES[byId(it.piece)];
          return (
            <span key={it.image} ref={(el) => { tags.current[i] = el; }} className="co-tag" aria-hidden>
              <b>{p.name}</b>
              <span>{money(p.price)}</span>
            </span>
          );
        })}
      </div>
    </section>
  );
}

/**
 * Finds the point inside the letters that is closest to the middle of the
 * screen and well inside a stroke: the text is drawn on a small canvas with
 * the same font, then searched outwards from the centre.
 */
function insideLetter(t: SVGTextElement, w: number, h: number) {
  const fallback = { x: w / 2, y: h / 2 };
  try {
    const q = 0.5, cw = Math.round(w * q), ch = Math.round(h * q);
    const c = document.createElement("canvas");
    c.width = cw; c.height = ch;
    const g = c.getContext("2d", { willReadFrequently: true });
    if (!g) return fallback;
    const cs = getComputedStyle(t);
    const fs = parseFloat(t.getAttribute("font-size") || "100") * q;
    g.font = `${cs.fontWeight} ${fs}px ${cs.fontFamily}`;
    (g as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = `${-0.04 * fs}px`;
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(t.textContent || "", cw / 2, ch / 2);
    const data = g.getImageData(0, 0, cw, ch).data;
    const on = (x: number, y: number) => x >= 0 && y >= 0 && x < cw && y < ch && data[(Math.round(y) * cw + Math.round(x)) * 4 + 3] > 200;
    // "well inside": filled here and a stroke's depth away in every direction
    const r = Math.max(4, fs * 0.05);
    const deep = (x: number, y: number) => on(x, y) && [0, 1, 2, 3, 4, 5, 6, 7].every((k) => on(x + Math.cos(k * 0.785) * r, y + Math.sin(k * 0.785) * r));
    for (let rad = 0; rad < Math.max(cw, ch) / 2; rad += 2) {
      const steps = Math.max(8, Math.round(rad * 0.8));
      for (let k = 0; k < steps; k++) {
        const x = cw / 2 + Math.cos((k / steps) * Math.PI * 2) * rad, y = ch / 2 + Math.sin((k / steps) * Math.PI * 2) * rad;
        if (deep(x, y)) return { x: x / q, y: y / q };
      }
    }
  } catch { /* fall back to the middle */ }
  return fallback;
}

/* ───────────────────────── Zoom ─────────────────────────
 * The workshop, first seen only through the letters of the name; the
 * letters grow until you fall through one of them into the room. */
export function Zoom() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const veil = useRef<SVGSVGElement>(null);
  const word = useRef<SVGTextElement>(null);
  const pic = useRef<HTMLImageElement>(null);
  const a = useRef<HTMLHeadingElement>(null);
  const b = useRef<HTMLHeadingElement>(null);
  const end = useRef<HTMLDivElement>(null);
  const maskId = `zm-${useId().replace(/:/g, "")}`;
  /** the stage size and the point inside the first letter that the zoom heads for */
  const zoom = useRef({ w: 1, h: 1, x: 0.5, y: 0.5 });

  const setup = () => {
    const st = stage.current!, v = veil.current!, t = word.current!;
    const w = st.clientWidth, h = st.clientHeight, phone = w < 760;
    v.setAttribute("viewBox", `0 0 ${w} ${h}`);
    v.querySelectorAll("rect").forEach((r) => { r.setAttribute("width", String(w)); r.setAttribute("height", String(h)); });
    // the mask covers the whole stage in its own units; left to the default it shrinks with the zoom
    const m = v.querySelector("mask")!;
    m.setAttribute("x", "0"); m.setAttribute("y", "0"); m.setAttribute("width", String(w)); m.setAttribute("height", String(h));
    t.setAttribute("x", String(w / 2));
    t.setAttribute("y", String(h / 2));
    t.setAttribute("font-size", String(Math.min(phone ? w * 0.34 : Math.min(w * 0.3, h * 0.6), (w * 0.9) / (BRAND.mark.length * 0.64))));
    // zoom into the letter stroke nearest the middle of the screen, so the letters grow from the centre
    // and you end up inside a letter, looking at the picture (never at a blank screen)
    zoom.current = { w, h, ...insideLetter(t, w, h) };
  };

  useEffect(() => { document.fonts?.ready.then(() => setup()); });

  useScene(section, (p) => {
    const e = reduced() ? 1 : ease(p / 0.7);
    const v = veil.current!;
    // zoom by shrinking the SVG's own view, so it is redrawn sharp every frame (a CSS scale leaves Chrome painting stale tiles)
    const z = zoom.current, k0 = Math.pow(120, e);
    v.setAttribute("viewBox", `${z.x - z.x / k0} ${z.y - z.y / k0} ${z.w / k0} ${z.h / k0}`);
    // a last soft fade, in case a screen edge still shows room colour near the end
    const fade = smooth((e - 0.82) / 0.14);
    v.style.opacity = String(1 - fade);
    v.style.visibility = fade > 0.995 ? "hidden" : "visible";
    pic.current!.style.transform = `scale(${lerp(1.3, 1, e)})`;
    const out = smooth(e / 0.22);
    a.current!.style.opacity = b.current!.style.opacity = String(1 - out);
    a.current!.style.transform = `translateY(${-out * 40}px)`;
    b.current!.style.transform = `translateY(${out * 40}px)`;
    const k = smooth((p - 0.72) / 0.16);
    end.current!.style.opacity = String(k);
    end.current!.style.transform = `translateY(${(1 - k) * 30}px)`;
    end.current!.style.pointerEvents = k > 0.5 ? "auto" : "none";
  }, setup);

  return (
    <section ref={section} className="zm" aria-label="The workshop">
      <div ref={stage} className="zm-stage">
        <div className="zm-win">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img ref={pic} src={img(STUDIO.image)} alt="The workshop: a long cutting table with folded cloth, and a man in the rust corduroy jacket" style={{ transformOrigin: `${STUDIO.focus.x * 100}% ${STUDIO.focus.y * 100}%` }} />
          <i className="zm-shade" aria-hidden />
        </div>
        {/* the room colour everywhere except inside the letters */}
        <svg ref={veil} className="zm-veil" aria-hidden>
          <defs>
            <mask id={maskId} maskUnits="userSpaceOnUse">
              <rect fill="#fff" />
              <text ref={word} fill="#000" textAnchor="middle" dominantBaseline="central" className="zm-word">{BRAND.mark}</text>
            </mask>
          </defs>
          <rect style={{ fill: "var(--bg)" }} mask={`url(#${maskId})`} />
        </svg>
        <h2 ref={a} className="zm-a">{STUDIO.title[0]}</h2>
        <h2 ref={b} className="zm-b"><em>{STUDIO.title[1]}</em></h2>
        <div ref={end} className="zm-end">
          <h3>{STUDIO.title[0]} <em>{STUDIO.title[1]}</em></h3>
          <p>{STUDIO.body}</p>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── Strip ─────────────────────────
 * A row of photographs that slides sideways while you scroll down. */
export function Strip({ onView }: { onView: View }) {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLElement | null)[]>([]);
  const travel = useRef(0);
  const sm = useRef(0);

  const setup = () => {
    const t = track.current!;
    travel.current = Math.max(0, t.scrollWidth - innerWidth);
    section.current!.style.height = `${innerHeight + travel.current}px`;
  };

  useScene(section, (p) => {
    sm.current = reduced() ? p : sm.current + (p - sm.current) * 0.14;
    // hold the title still for a moment before the row starts to move
    const x = -smooth((sm.current - 0.06) / 0.88) * travel.current;
    track.current!.style.transform = `translate3d(${x}px,0,0)`;
    const mid = innerWidth / 2;
    cards.current.forEach((c) => {
      if (!c) return;
      const r = c.getBoundingClientRect();
      const off = (r.left + r.width / 2 - mid) / innerWidth;
      (c.firstElementChild as HTMLElement).style.transform = `translateX(${-off * 12}%) scale(1.18)`;
    });
  }, setup);

  return (
    <section ref={section} className="st" aria-label="Out in it">
      <div className="st-stage">
        <div ref={track} className="st-track">
          <div className="st-intro">
            <p className="eyebrow">{STRIP.eyebrow}</p>
            <h2>{STRIP.title[0]}<br /><em>{STRIP.title[1]}</em></h2>
          </div>
          {STRIP.items.map((it, i) => {
            const p = it.piece ? PIECES[byId(it.piece)] : null;
            return (
              <figure key={it.image} className="st-card">
                <div className="st-pic" ref={(el) => { cards.current[i] = el; }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img(it.image)} alt={it.caption} loading="lazy" draggable={false} />
                </div>
                <figcaption>
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  <em>{it.caption}</em>
                  {p && (
                    <button type="button" onClick={(e) => onView(byId(p.id), e.currentTarget.closest("figure")!.querySelector(".st-pic") as HTMLElement)}>
                      {p.name}, {p.colour} · {money(p.price)}
                    </button>
                  )}
                </figcaption>
              </figure>
            );
          })}
        </div>
      </div>
    </section>
  );
}
