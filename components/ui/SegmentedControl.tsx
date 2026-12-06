"use client";

import React, { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { FieldLabel } from "./FieldMessage";

export interface SegmentedOption {
  value: string;
  label: React.ReactNode;
  /** Read out when the label is only an icon */
  ariaLabel?: string;
  disabled?: boolean;
}

interface SegmentedControlProps {
  options: SegmentedOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  label?: string;
  size?: "sm" | "md";
  /** Stretch to the container, every segment the same width */
  fullWidth?: boolean;
  disabled?: boolean;
  /** Name of a hidden input carrying the value in a form */
  name?: string;
  className?: string;
}

const sizing = {
  sm: { well: "rounded-11 p-[3px]", seg: "px-2.5 py-1.5 text-[12px] rounded-8", thumb: "rounded-8", inset: 3 },
  md: { well: "rounded-13 p-1", seg: "px-3.5 py-2 text-[13px] rounded-9", thumb: "rounded-9", inset: 4 },
};

/* One choice out of a few, as a sunken well with a raised thumb that
   slides to the pick: the same object as Tabs, but a form value rather
   than navigation. One Tab stop; arrow keys move and choose.        */
export function SegmentedControl({
  options,
  value,
  defaultValue,
  onChange,
  label,
  size = "md",
  fullWidth = false,
  disabled = false,
  name,
  className = "",
}: SegmentedControlProps) {
  const uid = useId();
  const [internal, setInternal] = useState(defaultValue ?? value ?? options[0]?.value ?? "");
  const current = value ?? internal;
  const [thumb, setThumb] = useState({ left: 0, width: 0, ready: false });
  const [moved, setMoved] = useState(false);
  const wellRef = useRef<HTMLDivElement>(null);
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const s = sizing[size];

  const measure = () => {
    const el = refs.current[current];
    const well = wellRef.current;
    if (!el || !well) return;
    setThumb({ left: el.offsetLeft, width: el.offsetWidth, ready: true });
  };

  // Before paint, so the thumb is never seen out of place
  useLayoutEffect(() => {
    measure();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current]);
  useEffect(() => {
    const ro = new ResizeObserver(measure);
    if (wellRef.current) ro.observe(wellRef.current);
    return () => ro.disconnect();
  });

  const choose = (v: string) => {
    if (disabled || v === current) return;
    setMoved(true);
    setInternal(v);
    onChange?.(v);
  };

  const enabled = options.filter((o) => !o.disabled);
  const onKeyDown = (e: React.KeyboardEvent) => {
    const i = enabled.findIndex((o) => o.value === current);
    let next = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (i + 1) % enabled.length;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (i - 1 + enabled.length) % enabled.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = enabled.length - 1;
    if (next < 0) return;
    e.preventDefault();
    const v = enabled[next].value;
    choose(v);
    refs.current[v]?.focus();
  };

  return (
    <div className={["flex flex-col gap-1.5", fullWidth ? "w-full" : "items-start", className].join(" ")}>
      {label && <FieldLabel id={`${uid}-label`}>{label}</FieldLabel>}
      <div
        ref={wellRef}
        role="radiogroup"
        aria-labelledby={label ? `${uid}-label` : undefined}
        aria-disabled={disabled || undefined}
        onKeyDown={onKeyDown}
        className={["relative flex items-center", fullWidth ? "w-full" : "inline-flex", s.well, disabled ? "opacity-40 pointer-events-none" : ""].join(" ")}
        style={{ background: "var(--well)", boxShadow: "var(--well-shadow)" }}
      >
        {thumb.ready && (
          <span
            aria-hidden
            className={["pointer-events-none absolute", s.thumb].join(" ")}
            style={{
              top: s.inset,
              bottom: s.inset,
              left: 0,
              width: thumb.width,
              transform: `translateX(${thumb.left}px)`,
              background: "var(--face)",
              boxShadow: "var(--thumb-shadow)",
              // No slide on first paint, only when the choice changes
              transition: moved
                ? "transform 340ms var(--ease-spring-gentle), width 340ms var(--ease-spring-gentle)"
                : "none",
            }}
          />
        )}
        {options.map((o) => {
          const on = o.value === current;
          return (
            <button
              key={o.value}
              ref={(el) => {
                refs.current[o.value] = el;
              }}
              type="button"
              role="radio"
              aria-checked={on}
              aria-label={o.ariaLabel}
              disabled={o.disabled}
              tabIndex={on ? 0 : -1}
              onClick={() => choose(o.value)}
              className={[
                "relative z-10 flex items-center justify-center gap-1.5 whitespace-nowrap font-medium cursor-pointer",
                "transition-[color,scale] duration-150 active:scale-[0.97]",
                "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ink",
                "disabled:cursor-not-allowed disabled:opacity-40",
                fullWidth ? "flex-1" : "",
                s.seg,
                on ? "text-ink" : "text-ink-muted hover:text-ink-soft",
              ].join(" ")}
            >
              {o.label}
            </button>
          );
        })}
      </div>
      {name && <input type="hidden" name={name} value={current} />}
    </div>
  );
}
