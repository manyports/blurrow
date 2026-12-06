import { MARK_TRAVEL, MARK_VIEWBOX, markPaths } from "@/lib/mark";

/* The mark, in the page's own light: its colours come from the theme,
   and inside anything marked data-brand it presses when pointed at.
   Each face is stroked in its own colour with round joins, which
   softens the key's corners the way the kit's corners are soft.    */
const up = markPaths(0);
const down = markPaths(MARK_TRAVEL);

const faces = [
  ["left", "var(--mark-left)"],
  ["right", "var(--mark-right)"],
  ["top", "var(--mark-top)"],
] as const;

function shape(key: keyof typeof up, fill: string, stroke?: string) {
  return (
    <path
      key={key}
      className="mark-face"
      d={up[key]}
      fill={fill}
      stroke={stroke}
      strokeWidth={stroke ? 0.8 : undefined}
      strokeLinejoin="round"
      style={{
        ["--up" as string]: `path("${up[key]}")`,
        ["--down" as string]: `path("${down[key]}")`,
      }}
    />
  );
}

export function BrandMark({ size = 24, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={(size * 18) / 24} viewBox={MARK_VIEWBOX} aria-hidden className={["shrink-0 overflow-visible", className].join(" ")}>
      {faces.map(([k, c]) => shape(k, c, c))}
      {shape("dish", "var(--mark-wall)")}
      {shape("floor", "var(--mark-floor)")}
      <path
        className="mark-face"
        d={up.lip}
        fill="none"
        stroke="var(--mark-lip)"
        strokeWidth={0.6}
        strokeLinecap="round"
        style={{
          ["--up" as string]: `path("${up.lip}")`,
          ["--down" as string]: `path("${down.lip}")`,
        }}
      />
    </svg>
  );
}
