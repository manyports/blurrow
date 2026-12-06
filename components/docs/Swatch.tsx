import { hueVar, kitHues } from "@/lib/hues";

/* The small square that says what colour something is. A category's
   own colour; four of them, tiled, for the whole kit; and for
   anything that isn't a category, an empty square in ink. The floor
   tones are pale in the light and deep in the dark, so a touch of
   ink is mixed in, which brings a swatch forward under either lamp. */
const tone = (fill: string) => `color-mix(in srgb, ${fill}, var(--ink) 14%)`;
const four = [kitHues[0], kitHues[1], kitHues[2], kitHues[3]];

export function Swatch({ category, kit = false, size = 10, className = "" }: { category?: string; kit?: boolean; size?: number; className?: string }) {
  const box = { width: size, height: size };
  if (kit)
    return (
      <span aria-hidden className={["grid shrink-0 grid-cols-2 gap-px overflow-hidden rounded-3", className].join(" ")} style={box}>
        {four.map((h) => (
          <span key={h} style={{ background: tone(`var(--iso-${h}-2)`) }} />
        ))}
      </span>
    );
  const fill = category ? hueVar(category) : undefined;
  return (
    <span
      aria-hidden
      className={["inline-block shrink-0 rounded-3", className].join(" ")}
      style={{ ...box, background: fill ? tone(fill) : "transparent", boxShadow: fill ? undefined : "inset 0 0 0 1.5px var(--ink-faint)" }}
    />
  );
}
