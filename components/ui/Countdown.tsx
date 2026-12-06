"use client";

import React, { useEffect, useRef, useState } from "react";

type Unit = "days" | "hours" | "minutes" | "seconds";

interface CountdownProps {
  /** When it reaches zero: a Date, a timestamp, or anything Date can parse */
  to: Date | number | string;
  /** Called once, when it gets there */
  onComplete?: () => void;
  /** Which tiles to show; days hide themselves while there are none left unless listed alone */
  units?: Unit[];
  /** Shown under each tile */
  labels?: Partial<Record<Unit, string>>;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const MS: Record<Unit, number> = { days: 86400000, hours: 3600000, minutes: 60000, seconds: 1000 };
const SIZES = {
  sm: { tile: "h-9 min-w-9 px-1.5 text-[17px] rounded-9", gap: "gap-1.5", label: "text-[10.5px]", colon: "h-9 gap-[5px]", dot: 3 },
  md: { tile: "h-12 min-w-12 px-2 text-[22px] rounded-11", gap: "gap-2", label: "text-[11px]", colon: "h-12 gap-[7px]", dot: 4 },
  lg: { tile: "h-16 min-w-16 px-2.5 text-[30px] rounded-14", gap: "gap-2.5", label: "text-[11.5px]", colon: "h-16 gap-[9px]", dot: 5 },
};

function split(left: number, units: Unit[]) {
  const out = {} as Record<Unit, number>;
  let rest = Math.max(0, left);
  for (const u of units) {
    out[u] = Math.floor(rest / MS[u]);
    rest -= out[u] * MS[u];
  }
  return out;
}

/* One digit that rolls: the new figure drops in from above as the old
   one sinks out below.                                                */
function Digit({ d }: { d: string }) {
  const [pair, setPair] = useState<{ cur: string; old: string | null; n: number }>({ cur: d, old: null, n: 0 });
  // Adjusted during render, so the roll starts in the same frame as the change
  if (pair.cur !== d) setPair({ cur: d, old: pair.cur, n: pair.n + 1 });
  return (
    <span className="relative inline-block w-[0.62em] overflow-hidden text-center" style={{ height: "1.15em", lineHeight: "1.15em" }}>
      {pair.old !== null && (
        <span key={`o${pair.n}`} className="animate-digit-out absolute inset-0">
          {pair.old}
        </span>
      )}
      <span key={`c${pair.n}`} className={["absolute inset-0", pair.n ? "animate-digit-in" : ""].join(" ")}>
        {pair.cur}
      </span>
    </span>
  );
}

/* Time left, as raised tiles that tick over like a flip clock. Before
   it's mounted (on the server) it shows dashes rather than a guess.   */
export function Countdown({
  to,
  onComplete,
  units = ["days", "hours", "minutes", "seconds"],
  labels,
  size = "md",
  className = "",
}: CountdownProps) {
  const target = new Date(to).getTime();
  const [now, setNow] = useState<number | null>(null);
  const done = useRef(false);
  const complete = useRef(onComplete);
  useEffect(() => {
    complete.current = onComplete;
  });

  useEffect(() => {
    done.current = false;
    let interval = 0;
    const tick = () => {
      const t = Date.now();
      setNow(t);
      if (t >= target && !done.current) {
        done.current = true;
        window.clearInterval(interval);
        complete.current?.();
      }
    };
    const first = requestAnimationFrame(tick);
    // Line the ticks up with the wall clock's seconds
    const align = window.setTimeout(() => {
      tick();
      interval = window.setInterval(tick, 1000);
    }, 1000 - (Date.now() % 1000));
    return () => {
      cancelAnimationFrame(first);
      window.clearTimeout(align);
      window.clearInterval(interval);
    };
  }, [target]);

  const left = now === null ? null : target - now;
  const shownUnits = left !== null && units.length > 1 && units[0] === "days" && left < MS.days ? units.slice(1) : units;
  const parts = left === null ? null : split(left, shownUnits);
  const s = SIZES[size];

  const summary =
    parts === null
      ? undefined
      : left! <= 0
        ? "finished"
        : `${shownUnits
            .filter((u) => u !== "seconds")
            .map((u) => `${parts[u]} ${u}`)
            .join(", ") || "under a minute"} left`;

  return (
    <div role="timer" aria-label={summary} className={["inline-flex items-start", s.gap, className].join(" ")}>
      {shownUnits.map((u, i) => {
        const text = parts === null ? "--" : String(parts[u]).padStart(2, "0");
        return (
          <React.Fragment key={u}>
            {/* two dots, centred on the tiles rather than set as a
                glyph, which sits wherever the font puts it        */}
            {i > 0 && (
              <span aria-hidden className={["flex flex-col items-center justify-center", s.colon].join(" ")}>
                {[0, 1].map((k) => (
                  <span key={k} className="rounded-full bg-ink-ghost" style={{ width: s.dot, height: s.dot }} />
                ))}
              </span>
            )}
            <div aria-hidden className="flex flex-col items-center gap-1.5">
              <div
                className={["flex items-center justify-center font-semibold tabular-nums tracking-[-0.02em] text-ink", s.tile].join(" ")}
                style={{ background: "var(--face)", boxShadow: "var(--face-shadow)", textShadow: "var(--emboss)" }}
              >
                {text.split("").map((d, k) => (
                  <Digit key={text.length - k} d={d} />
                ))}
              </div>
              <span className={["font-medium text-ink-muted", s.label].join(" ")}>{labels?.[u] ?? u}</span>
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
}
