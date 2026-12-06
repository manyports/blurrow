"use client";

import { useEffect, useState } from "react";

/* ── The landing page's isometric world ─────────────────────────────
   One drawing language for the whole page: a floor of tiles, turned 45°
   and tipped back 60° with no perspective, so it reads like a technical
   drawing; parts standing on it as solids in the kit's own materials;
   and colour on the floor only, one pastel per category of part.    */

/** One floor tile, in px */
export const C = 64;

// what colour means lives in lib/hues, so pages that render on the server can read it too
export { categoryHue, type Hue } from "@/lib/hues";

/* Deterministic noise for floor patterns, so server and client agree */
export function noise(a: number, b: number) {
  const n = Math.imul(a + 17, 73856093) ^ Math.imul(b + 31, 19349663);
  return ((n >>> 0) % 1000) / 1000;
}

/* Whether the reader asked for less motion */
export function useStill() {
  const [still, setStill] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const set = () => setStill(mq.matches);
    set();
    mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, []);
  return still;
}

/* Where a point in the world lands on screen, in unscaled px from the
   world's centre. x and y run along the floor, z straight up.       */
export function project(x: number, y: number, z: number, size: number) {
  const cx = x - size / 2;
  const cy = y - size / 2;
  return { sx: (cx + cy) / Math.SQRT2, sy: (cy - cx) / Math.SQRT2 / 2 - (z * Math.sqrt(3)) / 2 };
}

/* The frame's scale, shift and lift come from css variables, set per
   breakpoint on the frame, so the world and anything pinned over it
   move together.                                                   */
const placed = "translate(var(--iso-shift), var(--iso-lift))";

/* The world: a square of floor, centred in its frame */
export function World({ size, children }: { size: number; children: React.ReactNode }) {
  return (
    <div
      className="absolute left-1/2 top-1/2"
      style={{
        width: size,
        height: size,
        transformStyle: "preserve-3d",
        transform: `translate(-50%, -50%) ${placed} rotateX(60deg) rotateZ(-45deg) scale(var(--iso-scale))`,
      }}
    >
      {children}
    </div>
  );
}

/* Something flat on the screen, pinned to a point in the world: a label
   that stays upright and sharp, however the floor is turned.        */
export function Pin({
  at,
  size,
  children,
  className = "",
  style,
}: {
  at: [number, number, number];
  size: number;
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}) {
  // the world's scale is flat: it scales along the floor but not up from it,
  // so a point's place on the floor is scaled and its height is not
  const { sx, sy } = project(at[0], at[1], 0, size);
  const up = (at[2] * Math.sqrt(3)) / 2;
  return (
    <div
      className={["absolute", className].join(" ")}
      style={{
        left: `calc(50% + var(--iso-shift) + ${sx.toFixed(1)}px * var(--iso-scale))`,
        top: `calc(50% + var(--iso-lift) + ${sy.toFixed(1)}px * var(--iso-scale) - ${up.toFixed(1)}px)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

/* The floor: tiles with hairlines between them, each its own colour */
export function Tiles({ n, cells, still }: { n: number; cells: { bg: string; delay: number }[]; still?: boolean }) {
  return (
    <div aria-hidden className="absolute inset-0 grid gap-px" style={{ gridTemplateColumns: `repeat(${n}, 1fr)`, background: "var(--iso-line)" }}>
      {cells.map((c, i) => (
        <div key={i} style={{ background: c.bg, transition: `background-color 500ms ease ${still ? 0 : c.delay}ms` }} />
      ))}
    </div>
  );
}

export interface SolidProps {
  /** where it stands and its footprint, in px along the floor */
  x: number;
  y: number;
  w: number;
  d: number;
  /** how tall it is, in px */
  h: number;
  /** how far its underside floats off the floor, in px */
  z?: number;
  /** the top face's material, and what's on it */
  top?: React.ReactNode;
  topBg?: string;
  topShadow?: string;
  /** what the sides are made of under their shading, or false for a sheet with no sides */
  material?: string | false;
  /** the shading on the two sides you can see: the left (−x) and the front (+y) */
  shade?: [string, string];
  /** its shadow on the floor, pushed away from the lamp, or false for none */
  shadow?: { dx: number | string; dy: number | string; opacity?: number; blur?: number } | false;
  /** gone once it has sunk: hidden after its rise, shown at once */
  hidden?: boolean;
  /** pointer handlers, for a solid you can press */
  on?: React.HTMLAttributes<HTMLDivElement>;
  /** how height and float change, and how it moves across the floor */
  rise?: string;
  move?: string;
  className?: string;
}

/* A solid: a top face, the two sides you can see, and its shadow */
export function Solid({
  x,
  y,
  w,
  d,
  h,
  z = 0,
  top,
  topBg = "var(--panel-face)",
  topShadow = "inset 0 0 0 1px var(--iso-side)",
  material = "var(--panel-face)",
  shade = ["var(--iso-side)", "var(--iso-side-2)"],
  shadow = false,
  rise = "420ms var(--ease-out-soft)",
  move = "420ms var(--ease-out-soft)",
  hidden = false,
  on,
  className = "",
}: SolidProps) {
  const px = (v: number | string) => (typeof v === "number" ? `${v}px` : v);
  const side = (s: string) => ({ background: `linear-gradient(${s}, ${s}), ${material}`, boxShadow: "inset 0 0 0 1px var(--iso-side)" });

  return (
    <div {...on} className={["absolute", className].join(" ")} style={{ left: x, top: y, width: w, height: d, transformStyle: "preserve-3d", visibility: hidden ? "hidden" : "visible", transition: `left ${move}, top ${move}, visibility 0s linear ${hidden ? "460ms" : "0ms"}` }}>
      {shadow && (
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            background: "var(--iso-shadow)",
            filter: `blur(${shadow.blur ?? 12}px)`,
            transform: `translate(${px(shadow.dx)}, ${px(shadow.dy)})`,
            opacity: shadow.opacity ?? 1,
            transition: `transform ${rise}, opacity ${rise}, filter ${rise}`,
          }}
        />
      )}
      <div className="absolute inset-0" style={{ transformStyle: "preserve-3d", transform: `translateZ(${z}px)`, transition: `transform ${rise}` }}>
        {material !== false && (
          <>
            <div
              aria-hidden
              className="absolute left-0 top-0"
              style={{ ...side(shade[0]), width: h, height: d, transformOrigin: "left center", transform: "rotateY(-90deg)", transition: `width ${rise}, background ${rise}` }}
            />
            <div
              aria-hidden
              className="absolute left-0"
              style={{ ...side(shade[1]), top: d - h, width: w, height: h, transformOrigin: "bottom center", transform: "rotateX(-90deg)", transition: `top ${rise}, height ${rise}, background ${rise}` }}
            />
          </>
        )}
        <div className="absolute inset-0" style={{ background: topBg, boxShadow: topShadow, transform: `translateZ(${h}px)`, transition: `transform ${rise}` }}>
          {top}
        </div>
      </div>
    </div>
  );
}

/* A line standing straight up from the floor, for guides in an exploded view */
export function Riser({ x, y, from, to, rise }: { x: number; y: number; from: number; to: number; rise?: string }) {
  const len = Math.max(0, to - from);
  return (
    <div aria-hidden className="absolute" style={{ left: x, top: y, width: 0, height: 0, transformStyle: "preserve-3d" }}>
      <div
        className="absolute left-0 top-0"
        style={{
          width: len,
          height: 1,
          transformOrigin: "left center",
          transform: `translateZ(${from}px) rotateY(-90deg)`,
          background: "repeating-linear-gradient(90deg, var(--ink-faint) 0 4px, transparent 4px 8px)",
          opacity: len ? 0.7 : 0,
          transition: rise ? `width ${rise}, transform ${rise}, opacity ${rise}` : undefined,
        }}
      />
    </div>
  );
}

/* A flat label pinned to a point in the drawing: a dot on the point, a
   short leader, and the name, on whichever side has room.         */
export function Callout({
  at,
  size,
  name,
  side = "right",
  show = true,
  from = "sm",
}: {
  at: [number, number, number];
  size: number;
  name: string;
  side?: "left" | "right";
  show?: boolean;
  /** the width it first shows at, where there's room beside the drawing for it */
  from?: "sm" | "lg";
}) {
  return (
    <Pin at={at} size={size} className={["pointer-events-none z-10 hidden", from === "lg" ? "lg:block" : "sm:block"].join(" ")} style={{ opacity: show ? 1 : 0, transition: "opacity 300ms ease" }}>
      <span className={["absolute top-0 flex -translate-y-1/2 items-center", side === "right" ? "left-0 -translate-x-[3px]" : "right-0 translate-x-[3px] flex-row-reverse"].join(" ")}>
        <span className="h-[6px] w-[6px] shrink-0 rounded-full bg-ink" style={{ boxShadow: "0 0 0 2px var(--iso-floor)" }} />
        <span className="h-px w-7 bg-ink/50" />
        <span className="whitespace-nowrap rounded-6 px-2 py-1 text-[12.5px] font-medium text-ink" style={{ background: "var(--panel-face)", boxShadow: "var(--tile-shadow)" }}>
          {name}
        </span>
      </span>
    </Pin>
  );
}
