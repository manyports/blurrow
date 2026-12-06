"use client";

import React, { useId, useRef, useState } from "react";
import { FieldLabel } from "./FieldMessage";

interface RatingProps {
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  /** How many marks */
  max?: number;
  label?: string;
  /** Just show it: fractions like 4.3 fill part of a mark */
  readOnly?: boolean;
  /** Pick the same mark again to clear back to zero */
  clearable?: boolean;
  size?: "sm" | "md" | "lg";
  /** A mark other than the star; draw it in currentColor */
  icon?: React.ReactNode;
  /** Words for each value, read out and shown beside the marks */
  labels?: string[];
  disabled?: boolean;
  name?: string;
  className?: string;
}

const PX = { sm: 16, md: 22, lg: 28 };

/* A star with its points softened: the same path, stroked in its own
   colour with round joins                                         */
const Star = (
  <svg viewBox="0 0 24 24" width="100%" height="100%" fill="currentColor" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden>
    <path d="M12 3.2l2.6 5.5 6 .74-4.43 4.15 1.14 5.95L12 16.6l-5.31 2.94 1.14-5.95L3.4 9.44l6-.74z" />
  </svg>
);

/* A row of marks in ink. Hover previews in a lighter ink, a pick pops
   the chosen mark, and arrow keys step through like a radio group.
   Read-only, a fraction fills part of a mark.                     */
export function Rating({
  value,
  defaultValue = 0,
  onChange,
  max = 5,
  label,
  readOnly = false,
  clearable = true,
  size = "md",
  icon = Star,
  labels,
  disabled = false,
  name,
  className = "",
}: RatingProps) {
  const uid = useId();
  const [internal, setInternal] = useState(value ?? defaultValue);
  const current = value ?? internal;
  const [hover, setHover] = useState<number | null>(null);
  const [popped, setPopped] = useState<{ at: number; n: number } | null>(null);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const px = PX[size];
  const shown = hover ?? current;

  const choose = (n: number) => {
    const next = clearable && n === current ? 0 : n;
    setInternal(next);
    onChange?.(next);
    // A fresh key each pick, so picking twice pops twice
    setPopped((p) => ({ at: next, n: (p?.n ?? 0) + 1 }));
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    let next = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") next = Math.min(max, Math.round(current) + 1);
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") next = Math.max(clearable ? 0 : 1, Math.round(current) - 1);
    else if (e.key === "Home") next = clearable ? 0 : 1;
    else if (e.key === "End") next = max;
    if (next < 0) return;
    e.preventDefault();
    setInternal(next);
    onChange?.(next);
    setPopped((p) => ({ at: next, n: (p?.n ?? 0) + 1 }));
    refs.current[Math.max(0, next - 1)]?.focus();
  };

  const words = labels?.[Math.round(shown) - 1];

  // While the pointer previews a value that isn't picked, the marks show it in a lighter ink
  const previewing = hover !== null && hover !== Math.round(current);

  const mark = (i: number, fillPct: number, live: boolean) => (
    <span className="relative block" style={{ width: px, height: px }}>
      {/* The empty mark */}
      <span className="absolute inset-0 text-ink-ghost">{icon}</span>
      {/* The filled mark, clipped to how much of it is lit */}
      <span
        className={["absolute inset-0 transition-colors duration-150", previewing ? "text-ink-muted" : "text-ink"].join(" ")}
        style={{
          clipPath: `inset(0 ${100 - fillPct}% 0 0)`,
          transition: live ? "clip-path 160ms var(--ease-out-soft), color 150ms ease-out" : undefined,
        }}
      >
        <span
          key={popped?.at === i + 1 ? popped.n : undefined}
          className={["block h-full w-full", popped?.at === i + 1 ? "animate-rating-pop" : ""].join(" ")}
        >
          {icon}
        </span>
      </span>
    </span>
  );

  if (readOnly) {
    const v = Math.max(0, Math.min(max, current));
    return (
      <div className={["inline-flex items-center gap-2", className].join(" ")}>
        <div role="img" aria-label={`${v} out of ${max}`} className="flex items-center gap-[3px]">
          {Array.from({ length: max }, (_, i) => (
            <span key={i}>{mark(i, Math.max(0, Math.min(1, v - i)) * 100, false)}</span>
          ))}
        </div>
        {label && <span className="text-[12.5px] font-medium tabular-nums text-ink-muted">{label}</span>}
      </div>
    );
  }

  return (
    <div className={["group/field inline-flex flex-col gap-1.5", disabled ? "opacity-40 pointer-events-none" : "", className].join(" ")}>
      {label && <FieldLabel id={`${uid}-label`}>{label}</FieldLabel>}
      <div className="flex items-center gap-3">
        <div
          role="radiogroup"
          aria-labelledby={label ? `${uid}-label` : undefined}
          onKeyDown={onKeyDown}
          onPointerLeave={() => setHover(null)}
          className="flex items-center"
        >
          {Array.from({ length: max }, (_, i) => {
            const n = i + 1;
            const checked = Math.round(current) === n;
            return (
              <button
                key={n}
                ref={(el) => {
                  refs.current[i] = el;
                }}
                type="button"
                role="radio"
                aria-checked={checked}
                aria-label={labels?.[i] ?? `${n} out of ${max}`}
                // One Tab stop: the chosen mark, or the first when there's none
                tabIndex={checked || (current < 1 && i === 0) ? 0 : -1}
                onClick={() => choose(n)}
                onPointerEnter={(e) => e.pointerType !== "touch" && setHover(n)}
                className={[
                  "cursor-pointer rounded-6 p-[2px]",
                  "transition-[scale] duration-200 ease-[var(--ease-spring)] hover:scale-110 active:scale-95",
                  "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ink",
                ].join(" ")}
              >
                {mark(i, shown >= n ? 100 : 0, true)}
              </button>
            );
          })}
        </div>
        {labels && (
          <span aria-hidden className="min-w-[4rem] text-[12.5px] font-medium text-ink-muted">
            {words ?? ""}
          </span>
        )}
      </div>
      {name && <input type="hidden" name={name} value={current} />}
    </div>
  );
}
