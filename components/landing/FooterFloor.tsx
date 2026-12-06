"use client";

import { useEffect, useState } from "react";
import { playClick } from "./click";
import { kitHues } from "@/lib/hues";
import { Callout, noise, useStill, World } from "./iso";
import { useInView } from "./useInView";

/* ── The last floor ─────────────────────────────────────────────────
   The page ends on the floor it started on. The name is set on it in
   blocks: "blurrow" raised, a key per pixel that sinks when you sweep
   across it, and "/ui" cut into the floor, sunken. Raised to press,
   sunken to fill, spelled out in the kit's own name. It builds itself
   letter by letter the first time it comes into view.

   Built to stay light: the world is drawn at about the size it shows
   at, everything flat (tile lines, coloured tiles, pits, shadows) is
   one svg, and a key is three faces that move by a single transform,
   so pressing one never touches layout or paint.                  */

/* A small pixel face, five rows of body and two of ascender */
const glyphs: Record<string, string[]> = {
  b: ["#....", "#....", "####.", "#...#", "#...#", "#...#", "####."],
  l: ["##.", ".#.", ".#.", ".#.", ".#.", ".#.", "###"],
  u: [".....", ".....", "#...#", "#...#", "#...#", "#..##", ".##.#"],
  r: [".....", ".....", "#.##.", "##..#", "#....", "#....", "#...."],
  o: [".....", ".....", ".###.", "#...#", "#...#", "#...#", ".###."],
  w: [".....", ".....", "#...#", "#...#", "#.#.#", "#.#.#", ".#.#."],
  "/": ["..#", "..#", ".#.", ".#.", ".#.", "#..", "#.."],
  i: ["#", ".", "#", "#", "#", "#", "#"],
};

const WORD = "blurrow";
const CUT = "/ui";
const U = 24; // one tile, in world px: small, so the world rasterises near the size it's seen at
const W = 68; // tiles per side
const SIZE = W * U;
// the world's scale is flat (x and y only), so heights are in screen px and floor lengths are scaled:
// at full size a key stands about one and a half tiles tall
const H = 34; // how tall a key stands
const LOW = 8; // and how far down it goes when pressed
const SHADOW = 6; // how far a key's shadow falls along the floor, away from the lamp

/* one colour per letter, from the categories in order, so the name is made of the whole kit */
const letterHue = kitHues;

interface Pixel {
  x: number;
  y: number;
  col: number;
  letter: number;
}

function layout() {
  const raised: Pixel[] = [];
  const sunken: Pixel[] = [];
  const text = WORD + CUT;
  const width = [...text].reduce((w, ch, i) => w + glyphs[ch][0].length + (i ? 1 : 0), 0);
  const x0 = Math.floor((W - width) / 2);
  const y0 = Math.floor((W - 7) / 2);
  let x = x0;
  [...text].forEach((ch, li) => {
    const g = glyphs[ch];
    g.forEach((row, ry) =>
      [...row].forEach((cell, rx) => {
        if (cell !== "#") return;
        const p = { x: x + rx, y: y0 + ry, col: x + rx - x0, letter: li };
        (li < WORD.length ? raised : sunken).push(p);
      }),
    );
    x += g[0].length + 1;
  });
  return { raised, sunken, x0, y0, x1: x - 1 };
}

/* The coloured tiles: each letter's colour under and around its keys,
   and loose runs of pastel across the rest, like the hero's floor. */
function patches(raised: Pixel[], y0: number) {
  const map = new Map<string, string>();
  const hues = kitHues;
  for (let y = y0 - 14; y < y0 + 21; y++) {
    for (let x = 0; x < W; x++) {
      if (noise(Math.floor(x / 3) + 7, y + 3) < 0.09) map.set(`${x},${y}`, `var(--iso-${hues[Math.floor(noise(y, x + 11) * hues.length)]})`);
    }
  }
  for (const p of raised) {
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++) {
        const k = `${p.x + dx},${p.y + dy}`;
        if (!map.get(k)?.endsWith("-2)")) map.set(k, `var(--iso-${letterHue[p.letter]})`);
      }
  }
  for (const p of raised) map.set(`${p.x},${p.y}`, `var(--iso-${letterHue[p.letter]}-2)`);
  return [...map.entries()].map(([k, fill]) => {
    const [x, y] = k.split(",").map(Number);
    return { x, y, fill };
  });
}

// the name never changes, so it's laid out once
const { raised, sunken, x0, y0, x1 } = layout();
const tiles = patches(raised, y0);
// every key's shadow as one path: overlapping squares in one fill never darken twice
const shadowPath = raised.map((p) => `M${p.x * U + SHADOW},${p.y * U + SHADOW}h${U}v${U}h${-U}z`).join("");

/* Everything that lies flat, in one sheet: the tile lines, the coloured
   tiles, "/ui" cut into it, and the keys' shadows.               */
function Floor({ up }: { up: boolean }) {
  return (
    <svg aria-hidden width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} className="absolute inset-0 block">
      <defs>
        <pattern id="footer-tiles" width={U} height={U} patternUnits="userSpaceOnUse">
          <path d={`M${U},0H0V${U}`} fill="none" style={{ stroke: "var(--iso-line)" }} strokeWidth={1} />
        </pattern>
        <filter id="footer-soft" x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation={4} />
        </filter>
      </defs>
      <rect width={SIZE} height={SIZE} style={{ fill: "var(--iso-floor)" }} />
      {tiles.map((t) => (
        <rect key={`${t.x},${t.y}`} x={t.x * U} y={t.y * U} width={U} height={U} style={{ fill: t.fill }} />
      ))}
      <rect width={SIZE} height={SIZE} fill="url(#footer-tiles)" />
      {/* "/ui", sunk: a darker floor with its two far walls in shade */}
      {sunken.map((p) => (
        <g key={`s${p.x},${p.y}`}>
          <rect x={p.x * U + 0.5} y={p.y * U + 0.5} width={U - 1} height={U - 1} style={{ fill: "color-mix(in srgb, var(--ink) 10%, var(--iso-floor))" }} />
          <path d={`M${p.x * U + 0.5},${p.y * U + 0.5}h${U - 1}v${U - 1}h-5v${-(U - 6)}h${-(U - 6)}z`} style={{ fill: "var(--iso-side-2)" }} />
        </g>
      ))}
      <path d={shadowPath} filter="url(#footer-soft)" style={{ fill: "var(--iso-shadow)", opacity: up ? 1 : 0, transition: "opacity 900ms ease 300ms" }} />
    </svg>
  );
}

const sideStyle = (shade: string): React.CSSProperties => ({
  backgroundColor: "var(--panel-face)",
  backgroundImage: `linear-gradient(${shade}, ${shade})`,
  boxShadow: "inset 0 0 0 0.5px var(--iso-side)",
});

/* One pixel of the name: a key built once at full height and squashed
   along z, so going down and coming back up is a single transform. */
function Key({ p, up, still }: { p: Pixel; up: boolean; still: boolean }) {
  const [down, setDown] = useState(false);
  const [touched, setTouched] = useState(false);
  useEffect(() => {
    if (!down) return;
    const t = setTimeout(() => setDown(false), 420);
    return () => clearTimeout(t);
  }, [down]);

  const press = () => {
    setDown(true);
    setTouched(true);
  };
  const s = !up ? 0.001 : down ? LOW / H : 1;
  // the first time up it waits its turn, letter by letter; after a press it springs straight back
  const ease = still ? "0ms" : down ? "90ms var(--ease-in-soft)" : `700ms var(--ease-spring) ${touched ? 0 : p.col * 22}ms`;

  return (
    <div
      onPointerEnter={press}
      onPointerDown={() => {
        press();
        playClick({ pitch: 0.9 + (p.col % 7) * 0.05, volume: 0.1 });
      }}
      className="absolute"
      style={{
        left: p.x * U,
        top: p.y * U,
        width: U,
        height: U,
        transformStyle: "preserve-3d",
        transform: `scale3d(1, 1, ${s})`,
        transition: `transform ${ease}`,
      }}
    >
      <div aria-hidden className="absolute" style={{ ...sideStyle("var(--iso-side)"), left: 0, top: 0, width: H, height: U, transformOrigin: "left center", transform: "rotateY(-90deg)" }} />
      <div aria-hidden className="absolute" style={{ ...sideStyle("var(--iso-side-2)"), left: 0, top: U - H, width: U, height: H, transformOrigin: "bottom center", transform: "rotateX(-90deg)" }} />
      <div aria-hidden className="absolute inset-0" style={{ background: "var(--panel-face)", boxShadow: "inset 0 0 0 0.5px var(--iso-side)", transform: `translateZ(${H}px)` }} />
    </div>
  );
}

export function FooterFloor() {
  const [ref, inView] = useInView<HTMLDivElement>(0.3);
  const still = useStill();
  // once it has been seen it stays built
  const [seen, setSeen] = useState(false);
  if (inView && !seen) setSeen(true);
  const up = seen || still;

  return (
    <div
      ref={ref}
      aria-label="blurrow/ui"
      role="img"
      className="relative h-[250px] w-full overflow-hidden [--iso-lift:6px] [--iso-scale:0.29] [--iso-shift:0px] sm:h-[380px] sm:[--iso-scale:0.56] md:[--iso-scale:0.67] lg:h-[520px] lg:[--iso-scale:0.83] xl:h-[600px] xl:[--iso-scale:0.96]"
      style={{ background: "var(--iso-floor)", contentVisibility: "auto", containIntrinsicSize: "auto 600px" }}
    >
      <World size={SIZE}>
        <Floor up={up} />
        {raised.map((p) => (
          <Key key={`${p.x},${p.y}`} p={p} up={up} still={still} />
        ))}
      </World>

      <Callout size={SIZE} at={[(x0 + 22) * U, (y0 + 7) * U, 0]} name="raised to press" show={up} from="lg" />
      <Callout size={SIZE} at={[(x1 + 1) * U, (y0 + 4) * U, 0]} name="sunken to fill" show={up} from="lg" />

      {/* the floor comes up out of the page, and lies down flat into the plan below */}
      <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: "linear-gradient(to bottom, var(--page) 0%, transparent 16%, transparent 84%, var(--iso-floor) 100%)" }} />
    </div>
  );
}
