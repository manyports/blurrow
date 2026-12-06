"use client";

import React, { useEffect, useState } from "react";

interface MeterProps {
  value: number;
  min?: number;
  max?: number;
  /** Below this is the low zone */
  low?: number;
  /** Above this is the high zone */
  high?: number;
  /** Where good is. The zone holding it is green, the next one amber, the far one red. */
  optimum?: number;
  label?: string;
  /** Format the reading, e.g. (v) => `${v}%` */
  format?: (value: number) => React.ReactNode;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZES = {
  sm: { width: 180, segments: 12, height: 10, value: "text-[18px]" },
  md: { width: 240, segments: 16, height: 12, value: "text-[22px]" },
  lg: { width: 320, segments: 20, height: 12, value: "text-[26px]" },
};

type Zone = 0 | 1 | 2;
const TONES = ["var(--success)", "var(--warning)", "var(--danger)"];
/* The same rule as HTML's <meter>: the zone holding the optimum is good,
   its neighbour is so-so, and the far side is bad.                   */
const zoneOf = (n: number, low: number, high: number): Zone => (n < low ? 0 : n > high ? 2 : 1);

/* A row of lamps in a sunken strip, like the level meter on a mixing
   desk. The reading lights them from the left. Give it low, high and
   optimum and the lit run takes the colour of the zone the reading is
   in, while each unlit lamp is printed faintly in its own zone's
   colour, so you can see where amber and red start.             */
export function Meter({
  value,
  min = 0,
  max = 100,
  low,
  high,
  optimum,
  label,
  format = (v) => Math.round(v),
  size = "md",
  className = "",
}: MeterProps) {
  const s = SIZES[size];
  const zoned = low !== undefined || high !== undefined;
  const lo = low ?? min;
  const hi = high ?? max;
  const opt = optimum ?? (min + max) / 2;
  const span = max - min || 1;
  const v = Math.min(max, Math.max(min, value));
  const lit = Math.round(((v - min) / span) * s.segments);
  const toneFor = (z: Zone) => TONES[Math.abs(z - zoneOf(opt, lo, hi))];
  // the lit run takes the colour of the zone the reading is in
  const reading = zoned ? toneFor(zoneOf(v, lo, hi)) : "var(--ink)";

  // Lamps come on one after another the first time, then follow the reading
  const [shown, setShown] = useState(0);
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(lit));
    const done = setTimeout(() => setSettled(true), 400 + s.segments * 22);
    return () => {
      cancelAnimationFrame(id);
      clearTimeout(done);
    };
  }, [lit, s.segments]);

  return (
    <div className={["flex w-full flex-col gap-2.5", className].join(" ")} style={{ maxWidth: s.width }}>
      <div className="flex items-baseline justify-between gap-4">
        {label && <span className="truncate text-[13px] font-medium text-ink-label">{label}</span>}
        <span className={["ml-auto shrink-0 font-medium leading-none tabular-nums tracking-[-0.03em] text-ink", s.value].join(" ")}>
          {format(value)}
        </span>
      </div>

      <div
        role="meter"
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        className="flex gap-[3px] rounded-7 p-[3px]"
        style={{ background: "var(--well)", boxShadow: "var(--well-shadow)" }}
      >
        {Array.from({ length: s.segments }, (_, i) => {
          const mid = min + ((i + 0.5) / s.segments) * span;
          const on = i < shown;
          // an unlit lamp is printed faintly in its own zone's colour
          const tone = on ? reading : zoned ? toneFor(zoneOf(mid, lo, hi)) : "var(--ink)";
          const first = i === 0;
          const last = i === s.segments - 1;
          return (
            <span
              key={i}
              aria-hidden
              className="flex-1"
              style={{
                height: s.height,
                // the strip's ends follow the well's corners; the lamps between are square-ish
                borderRadius: `${first ? 4 : 1.5}px ${last ? 4 : 1.5}px ${last ? 4 : 1.5}px ${first ? 4 : 1.5}px`,
                background: on ? tone : `color-mix(in oklab, ${tone} ${zoned ? 16 : 9}%, transparent)`,
                boxShadow: on ? "inset 0 1px 0 rgba(255,255,255,0.28), inset 0 -1px 0 rgba(0,0,0,0.12)" : "none",
                transition: "background-color 140ms ease-out, box-shadow 140ms ease-out",
                transitionDelay: settled ? "0ms" : `${i * 22}ms`,
              }}
            />
          );
        })}
      </div>
    </div>
  );
}
