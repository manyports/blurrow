/* Drawing pieces for the generated icons and link-preview images.
   Satori (next/og) understands a subset of css, so everything here
   is flexbox, gradients and box-shadows: the same materials as the
   kit, written out longhand.

   The banners follow the landing page, not a poster: the page's own
   grey, lit from above, one object on it and as few words as will
   do. A link preview is seen at ~400px wide, so whatever is on it
   has to survive being that small.                                 */
import type { ReactNode } from "react";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { categoryHue, kitHues, type Hue } from "./hues";
import { MARK_HEIGHT, MARK_RATIO, MARK_VIEWBOX, markInk, markPaths } from "./mark";

export async function ogFonts() {
  const dir = path.join(process.cwd(), "app", "fonts", "ttf");
  const [regular, medium, semibold] = await Promise.all([
    readFile(path.join(dir, "Archivo-Regular.ttf")),
    readFile(path.join(dir, "Archivo-Medium.ttf")),
    readFile(path.join(dir, "Archivo-SemiBold.ttf")),
  ]);
  return [
    {
      name: "Archivo",
      data: regular,
      weight: 400 as const,
      style: "normal" as const,
    },
    {
      name: "Archivo",
      data: medium,
      weight: 500 as const,
      style: "normal" as const,
    },
    {
      name: "Archivo",
      data: semibold,
      weight: 600 as const,
      style: "normal" as const,
    },
  ];
}

/* The kit's ink, from styles.css (oklch values written out as hex) */
export const ink = {
  strong: "#0a0a0a",
  base: "#171717",
  body: "#525252",
  muted: "#737373",
  faint: "#a1a1a1",
};

/* The mark, from lib/mark: the ink key with its dish, as the site's
   header shows it on the light page. With `cast`, it stands on the
   page and throws a soft shadow under the overhead light. At favicon
   sizes it gets a pale halo, so the ink key still has an edge on a
   dark browser tab and the halo vanishes on a light one.          */
export function Mark({ size, cast = false }: { size: number; cast?: boolean }) {
  const p = markPaths(0);
  const small = size <= 48;
  const c = markInk;
  return (
    <svg width={size} height={size * MARK_RATIO} viewBox={MARK_VIEWBOX} style={{ overflow: "visible" }}>
      {/* a soft shadow, without filters: the footprint a few times over, each wider and fainter */}
      {cast && [2.4, 1.6, 0.8].map((g) => <path key={g} d={`M12,${8.5 - g / 2} L${22.4 + g},13.8 L12,${19.1 + g / 2} L${1.6 - g},13.8 Z`} fill="rgba(0,0,0,0.09)" />)}
      {small && <path d={p.outline} fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth={2.4} strokeLinejoin="round" />}
      <path d={p.left} fill={c.left} stroke={c.left} strokeWidth={0.8} strokeLinejoin="round" />
      <path d={p.right} fill={c.right} stroke={c.right} strokeWidth={0.8} strokeLinejoin="round" />
      <path d={p.top} fill={c.top} stroke={c.top} strokeWidth={0.8} strokeLinejoin="round" />
      <path d={p.dish} fill={c.wall} />
      <path d={p.floor} fill={c.floor} />
      <path d={p.lip} fill="none" stroke={c.lip} strokeWidth={0.6} strokeLinecap="round" />
    </svg>
  );
}

/* Banners are drawn at 1200x630 and rendered at 2x, so text and edges
   stay sharp on high-density screens instead of being upscaled.     */
export const OG = { width: 1200, height: 630, scale: 2 };
export const ogSize = {
  width: OG.width * OG.scale,
  height: OG.height * OG.scale,
};

/* The landing page's grey, with the light coming from above it: a soft
   pool near the top edge, the floor a touch darker toward the bottom. */
export function OgPage({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        width: ogSize.width,
        height: ogSize.height,
        display: "flex",
        background: "#ebebeb",
      }}
    >
      <div
        style={{
          position: "relative",
          width: OG.width,
          height: OG.height,
          display: "flex",
          fontFamily: "Archivo",
          color: ink.base,
          background: "radial-gradient(60% 75% at 50% 0%, rgba(255,255,255,0.8) 0%, rgba(255,255,255,0) 100%), linear-gradient(180deg, rgba(17,17,17,0) 55%, rgba(17,17,17,0.035) 100%)",
          // satori scales around the centre, so shift by half the growth
          transform: `translate(${(OG.width * (OG.scale - 1)) / 2}px, ${(OG.height * (OG.scale - 1)) / 2}px) scale(${OG.scale})`,
        }}
      >
        {children}
      </div>
    </div>
  );
}

/* ── Banners ────────────────────────────────────────────────────────
   Every page's link preview is the same drawing as the landing page:
   on the left, where you are and what the page is; on the right, a
   patch of the isometric floor with the ink key standing on it. The
   floor follows the site's one rule for colour: a component's page
   lights the tiles around the key in its category's colour, and every
   other page scatters all eight, because it stands for the whole kit.
   The hexes are the light theme's, from globals.css.              */

const floorHex = { floor: "#f4f4f2", line: "#e4e4e1" };
const hueHex: Record<Hue, [string, string]> = {
  lilac: ["#eee3fa", "#e2d0f6"],
  peach: ["#fbe7d5", "#f6d6b8"],
  mint: ["#def2e4", "#c9e9d3"],
  sky: ["#dfe9fa", "#cbdbf6"],
  butter: ["#f7f0d6", "#efe3b6"],
  rose: ["#fae3e8", "#f4cfd8"],
  sand: ["#efebe4", "#e2dccf"],
  aqua: ["#dcf1f0", "#c4e6e4"],
};

/* the same deterministic noise the landing page's floors use */
function noise(a: number, b: number) {
  const n = Math.imul(a + 17, 73856093) ^ Math.imul(b + 31, 19349663);
  return ((n >>> 0) % 1000) / 1000;
}

const N = 18; // tiles per side
const A = 34; // half a tile's width on screen; tiles are twice as wide as tall
const CX = 905; // where the floor's centre lands
const CY = 372;

/* a point on the floor, in tiles, to the banner, in px */
const at = (i: number, j: number) => [CX + (i - j) * A, CY + (i + j - N) * (A / 2)] as const;
const tile = (i: number, j: number, w = 1, d = 1) => {
  const p = [at(i, j), at(i + w, j), at(i + w, j + d), at(i, j + d)];
  return `M${p.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" L")} Z`;
};

function BannerFloor({ category }: { category?: string }) {
  const own = category ? categoryHue[category] : undefined;
  const k = N / 2 - 1.5; // the key stands on the 3x3 tiles in the middle
  const tiles: { d: string; fill: string }[] = [];
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      const under = i >= k && i < k + 3 && j >= k && j < k + 3;
      const near = i >= k - 1 && i < k + 4 && j >= k - 1 && j < k + 4;
      let fill: string | undefined;
      if (own && under) fill = hueHex[own][1];
      else if (own && near) fill = hueHex[own][0];
      else if (noise(Math.floor(i / 3) + 13, j + 5) < (own ? 0.08 : 0.13)) {
        const h = kitHues[Math.floor(noise(j, i + 7) * kitHues.length)];
        if (h !== own) fill = hueHex[h][noise(i, j) < 0.3 ? 1 : 0];
      }
      if (fill) tiles.push({ d: tile(i, j), fill });
    }
  }
  const lines: string[] = [];
  for (let n = 0; n <= N; n++) {
    const [x1, y1] = at(n, 0);
    const [x2, y2] = at(n, N);
    const [x3, y3] = at(0, n);
    const [x4, y4] = at(N, n);
    lines.push(`M${x1},${y1} L${x2},${y2}`, `M${x3},${y3} L${x4},${y4}`);
  }
  // the key: the mark's drawing, scaled so its footprint covers the middle 3x3
  const s = (6 * A) / 20;
  const [bx, by] = at(k + 1.5, k + 1.5);
  const p = markPaths(0);
  const c = markInk;
  return (
    <svg width={OG.width} height={OG.height} viewBox={`0 0 ${OG.width} ${OG.height}`} style={{ position: "absolute", left: 0, top: 0 }}>
      <defs>
        <radialGradient id="fade" cx={CX / OG.width} cy={(CY - 20) / OG.height} r="0.42" gradientTransform={`translate(${CX / OG.width} ${(CY - 20) / OG.height}) scale(1 ${OG.width / OG.height}) translate(${-CX / OG.width} ${-(CY - 20) / OG.height})`}>
          <stop offset="0.55" stopColor="#fff" />
          <stop offset="1" stopColor="#000" />
        </radialGradient>
        <mask id="island">
          <rect width={OG.width} height={OG.height} fill="url(#fade)" />
        </mask>
      </defs>
      <g mask="url(#island)">
        <path d={tile(0, 0, N, N)} fill={floorHex.floor} />
        {tiles.map((t, i) => (
          <path key={i} d={t.d} fill={t.fill} />
        ))}
        <path d={lines.join(" ")} stroke={floorHex.line} strokeWidth={1.2} fill="none" />
      </g>
      {/* its shadow, straight down from the light overhead, softened by layering */}
      {[14, 9, 4].map((g) => (
        <path key={g} d={tile(k - g / 34, k + 0.35 - g / 34, 3 + g / 17, 3 + g / 17)} fill="rgba(17,17,17,0.07)" />
      ))}
      <g transform={`translate(${bx - 12 * s} ${by - (8 + MARK_HEIGHT) * s}) scale(${s})`}>
        <path d={p.left} fill={c.left} stroke={c.left} strokeWidth={0.5} strokeLinejoin="round" />
        <path d={p.right} fill={c.right} stroke={c.right} strokeWidth={0.5} strokeLinejoin="round" />
        <path d={p.top} fill={c.top} stroke={c.top} strokeWidth={0.5} strokeLinejoin="round" />
        <path d={p.dish} fill={c.wall} />
        <path d={p.floor} fill={c.floor} />
        <path d={p.lip} fill="none" stroke={c.lip} strokeWidth={0.35} strokeLinecap="round" />
      </g>
    </svg>
  );
}

/* A page's banner. `title` is one line, or a pair whose second half is
   set faint, the way the hero splits its headline.                */
export async function banner({ where, title, line, category }: { where?: string; title: string | [string, string]; line?: string; category?: string }) {
  const [t1, t2] = typeof title === "string" ? [title, undefined] : title;
  const longest = Math.max(t1.length, t2?.length ?? 0);
  // one line each, as large as fits the column (archivo runs about 0.4em a letter at this tracking)
  const size = Math.min(108, Math.floor(640 / (0.42 * longest)));
  // archivo has no ⌘ glyph
  const text = line?.replace(/⌘/g, "cmd+");
  return new ImageResponse(
    (
      <OgPage>
        <div style={{ position: "relative", width: "100%", height: "100%", display: "flex" }}>
          <BannerFloor category={category} />
          <div style={{ position: "absolute", left: 80, top: 64, bottom: 72, width: 660, display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <Mark size={44} />
              <div style={{ display: "flex", fontSize: 28, fontWeight: 600, letterSpacing: -0.9 }}>
                <span style={{ color: ink.base }}>blurrow</span>
                {where && <span style={{ color: ink.faint, fontWeight: 500, marginLeft: 12 }}>/ {where}</span>}
              </div>
            </div>
            <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", fontSize: size, fontWeight: 500, letterSpacing: -size * 0.05, lineHeight: 1 }}>
              <span style={{ color: ink.base }}>{t1}</span>
              {t2 && <span style={{ color: ink.faint }}>{t2}</span>}
            </div>
            {text && <div style={{ display: "flex", maxWidth: 520, marginTop: 26, fontSize: 28, lineHeight: 1.35, letterSpacing: -0.3, color: ink.muted }}>{text}</div>}
          </div>
        </div>
      </OgPage>
    ),
    { ...ogSize, fonts: await ogFonts() },
  );
}

/* What every banner route declares about its image */
export const bannerMeta = (alt: string) => [{ id: "banner", size: ogSize, contentType: "image/png", alt }];
