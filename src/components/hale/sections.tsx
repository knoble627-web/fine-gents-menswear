"use client";

import { useEffect, useId, useRef } from "react";
import { BRAND, STREET, STRIP, STUDIO } from "../../config";
import { img } from "./rail";


const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => { t = clamp(t); return t * t * (3 - 2 * t); };
const ease = (t: number) => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };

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

/* ───────────────────────── Tiles ─────────────────────────
 * A street picture that builds itself out of squares as you scroll. */
export function Tiles() {
  const section = useRef<HTMLElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const pic = useRef<HTMLImageElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const shade = useRef<HTMLElement>(null);
  const tiles = useRef<{ el: HTMLElement; delay: number }[]>([]);

  const setup = () => {
    const g = grid.current!;
    const phone = innerWidth < 760;
    const cols = phone ? 5 : 12, rows = phone ? 9 : 7;
    g.innerHTML = "";
    g.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
    g.style.gridTemplateRows = `repeat(${rows}, 1fr)`;
    const list: { el: HTMLElement; delay: number }[] = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const el = document.createElement("i");
      g.appendChild(el);
      // the picture opens from where he is walking, with a little randomness so it never looks mechanical
      const dx = (c + 0.5) / cols - 0.68, dy = (r + 0.5) / rows - 0.5;
      const rnd = Math.abs(Math.sin(r * 12.9898 + c * 78.233) * 43758.5453) % 1;
      list.push({ el, delay: clamp(Math.hypot(dx * 1.2, dy) / 0.8) * 0.72 + rnd * 0.28 });
    }
    tiles.current = list;
  };

  useScene(section, (p) => {
    const q = reduced() ? 1 : clamp((p + 0.22) / 0.66);
    for (const t of tiles.current) {
      const x = clamp((q - t.delay * 0.62) / 0.38), tp = 1 - Math.pow(1 - x, 3); // fast start, so a square never lingers as a thin line
      t.el.style.transform = `scale(${(1 - tp) * 1.04})`; // a touch over 1 so no hairline shows between squares
      t.el.style.borderRadius = `${tp * 40}%`;
    }
    pic.current!.style.transform = `scale(${lerp(1.16, 1, ease(q))})`;
    shade.current!.style.opacity = String(smooth((q - 0.5) / 0.4));
    const a = smooth((p - 0.55) / 0.2);
    title.current!.style.opacity = String(a);
    title.current!.style.transform = `translateY(${(1 - a) * 40}px)`;
  }, setup);

  return (
    <section ref={section} className="tl" aria-label="Out the door">
      <div className="tl-stage">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img ref={pic} className="tl-img" src={img(STREET.image)} alt="A man walking down an old stone street in a long wool coat" />
        <div ref={grid} className="tl-grid" aria-hidden />
        <i ref={shade} className="tl-shade" aria-hidden />
        <h2 ref={title} className="tl-title">{STREET.title[0]}<br /><em>{STREET.title[1]}</em></h2>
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
export function Strip() {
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
            return (
              <figure key={it.image} className="st-card">
                <div className="st-pic" ref={(el) => { cards.current[i] = el; }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img(it.image)} alt={it.caption} loading="lazy" draggable={false} />
                </div>
                <figcaption>
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  <em>{it.caption}</em>
                </figcaption>
              </figure>
            );
          })}
        </div>
      </div>
    </section>
  );
}
