"use client";

import React, { useId } from "react";

interface SparklineProps {
  /** At least two points; the scale fits whatever range they cover */
  data: number[];
  /** Height in px; the line always fills the width it's given */
  height?: number;
  /** Shade the area under the line */
  fill?: boolean;
  /** Mark the latest value with a dot */
  dot?: boolean;
  /** Fade the line in from the left edge instead of starting it at a hard cut */
  fade?: boolean;
  /** For use on a dark face */
  dark?: boolean;
  /** Read out instead of the chart, e.g. "visits, up 12% this week" */
  label?: string;
  className?: string;
}

/* A line with no axes, for a trend beside a number. It sweeps in from
   the left the first time it appears, and the dot lands last.        */
export function Sparkline({
  data,
  height = 56,
  fill = true,
  dot = true,
  fade = true,
  dark = false,
  label,
  className = "",
}: SparklineProps) {
  const uid = useId();
  if (data.length < 2) return null;
  const W = 120;
  const H = 44;
  const P = 6;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const step = (W - P * 2) / (data.length - 1);

  const pts = data.map((d, i) => {
    const x = P + i * step;
    const y = H - P - ((d - min) / range) * (H - P * 2);
    return [x, y] as const;
  });

  const line = pts.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  // The fill runs off both edges so it reads as part of the surface
  const area = `M0,${pts[0][1].toFixed(1)} ${line.replace(/^M/, "L")} L${W},${pts[pts.length - 1][1].toFixed(1)} L${W},${H} L0,${H} Z`;

  const stroke = dark ? "var(--spark-dark)" : "var(--spark)";
  const gradId = `spark-fade-${uid.replace(/:/g, "")}`;
  const [lx, ly] = pts[pts.length - 1];
  const mask = fade ? "linear-gradient(90deg, transparent 0%, black 18%)" : undefined;

  return (
    <div
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={["relative w-full", className].join(" ")}
      style={{ height, maskImage: mask, WebkitMaskImage: mask }}
    >
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="animate-spark-reveal absolute inset-0 h-full w-full overflow-visible">
        {fill && (
          <>
            <defs>
              <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" style={{ stopColor: stroke }} stopOpacity={dark ? 0.2 : 0.08} />
                <stop offset="100%" style={{ stopColor: stroke }} stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d={area} fill={`url(#${gradId})`} />
          </>
        )}
        <path
          d={line}
          fill="none"
          style={{ stroke }}
          strokeOpacity={dark ? 0.85 : 0.9}
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {/* Drawn in HTML so it stays round when the SVG stretches */}
      {dot && (
        <span
          className="animate-spark-dot absolute h-[7px] w-[7px] -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            left: `${(lx / W) * 100}%`,
            top: `${(ly / H) * 100}%`,
            background: stroke,
            boxShadow: dark ? "0 0 0 3px var(--spark-dark-halo)" : "0 0 0 3px var(--spark-halo)",
          }}
        />
      )}
    </div>
  );
}
