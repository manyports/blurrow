"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { FieldLabel } from "./FieldMessage";

type KnobSize = "sm" | "md" | "lg";

interface KnobProps {
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  /** Fires once the knob is let go, for work too heavy to do while turning */
  onCommit?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  label?: string;
  /** Show the value under the knob; pass a function to format it */
  showValue?: boolean | ((value: number) => React.ReactNode);
  /** − and + keys either side of the value, for exact steps; on by default */
  steppers?: boolean;
  size?: KnobSize;
  disabled?: boolean;
  /** Name of a hidden input carrying the value in a form */
  name?: string;
  className?: string;
}

const SIZES: Record<KnobSize, number> = { sm: 64, md: 88, lg: 112 };

/* The dial sweeps 270°, from 7:30 round to 4:30, like a volume knob */
const SWEEP = 270;
const START = -135;

/* Close to the middle the pointer's angle swings wildly, so there the
   knob reads straight up and down instead, this far end to end     */
const TRAVEL = 160;
const CORE = 0.2; // the middle, as a share of the knob's size
/* Holding shift makes it this many times finer */
const FINE = 5;
/* A held − or + repeats after this long, this often */
const HOLD = 380;
const REPEAT = 70;

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
/* Trig rounded, so the server and the browser draw the same numbers */
const fix = (n: number) => Math.round(n * 1000) / 1000;
const decimals = (n: number) => (String(n).split(".")[1] ?? "").length;

/* Where the pointer is, as an angle from 12 o'clock, clockwise, in
   degrees (−180 to 180), and how far from the middle as a share of
   the knob's width                                                */
function polar(e: { clientX: number; clientY: number }, el: Element) {
  const r = el.getBoundingClientRect();
  const dx = e.clientX - (r.left + r.width / 2);
  const dy = e.clientY - (r.top + r.height / 2);
  return { angle: (Math.atan2(dx, -dy) * 180) / Math.PI, dist: Math.hypot(dx, dy) / r.width, dy: e.clientY };
}
/* The shortest way round from one angle to the next */
const turn = (from: number, to: number) => ((to - from + 540) % 360) - 180;

/* The scale is drawn on a 100 × 100 board: a groove round the dial with
   the value lit along it, and a tick every tenth outside that.     */
const R = 42;
const C = 2 * Math.PI * R;
const RING = (SWEEP / 360) * C;
const DIAL = 0.68;

/* A raised dial with a groove round it that lights up to the value.
   It turns the way a real one does: take hold anywhere and go round
   it, and it follows your hand from where it was, without jumping.
   Press the scale itself and it goes straight there. Near the middle,
   where going round makes no sense, drag up or down instead. Shift
   makes it fine; − and + step it exactly, and repeat while held. The
   wheel, arrows, page keys, home and end work too, and a double-click
   puts it back where it started.                                  */
export function Knob({
  value,
  defaultValue,
  onChange,
  onCommit,
  min = 0,
  max = 100,
  step = 1,
  label,
  showValue = true,
  steppers = true,
  size = "md",
  disabled = false,
  name,
  className = "",
}: KnobProps) {
  const uid = useId();
  const [internal, setInternal] = useState(defaultValue ?? value ?? min);
  const current = value ?? internal;
  // what a double-click goes back to: wherever it started
  const [initial] = useState(defaultValue ?? value ?? min);
  const [dragging, setDragging] = useState(false);
  const digits = decimals(step);
  const px = SIZES[size];
  const range = max - min || 1;

  const snap = (n: number) => Number(clamp(Math.round((n - min) / step) * step + min, min, max).toFixed(digits));
  const set = (n: number, commit = false) => {
    const next = snap(n);
    setInternal(next);
    if (next !== current) onChange?.(next);
    if (commit) onCommit?.(next);
    return next;
  };

  const t = (current - min) / range;
  const angle = START + t * SWEEP;

  /* The raw value is kept unsnapped while turning, so slow turns on a
     coarse step still get there                                      */
  const drag = useRef<{ raw: number; angle: number; y: number; last: number } | null>(null);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || e.button !== 0) return;
    e.preventDefault();
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    el.focus();
    const p = polar(e, el);
    let raw = current;
    // pressed on the scale, outside the dial and inside its sweep: go straight there
    if (p.dist > DIAL / 2 && Math.abs(p.angle) <= SWEEP / 2 + 6) {
      raw = min + clamp((p.angle - START) / SWEEP, 0, 1) * range;
      raw = set(raw);
    }
    drag.current = { raw, angle: p.angle, y: p.dy, last: raw };
    setDragging(true);
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const p = polar(e, e.currentTarget);
    const fine = e.shiftKey ? 1 / FINE : 1;
    // round it, by the angle; in the middle, up and down
    const delta = p.dist < CORE ? ((d.y - p.dy) / TRAVEL) * range : (turn(d.angle, p.angle) / SWEEP) * range;
    d.raw = clamp(d.raw + delta * fine, min, max);
    d.angle = p.angle;
    d.y = p.dy;
    d.last = set(d.raw);
  };
  const endDrag = () => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    setDragging(false);
    onCommit?.(d.last);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const big = Math.max(step, range / 10);
    const moves: Record<string, number> = {
      ArrowUp: step * (e.shiftKey ? 10 : 1),
      ArrowRight: step * (e.shiftKey ? 10 : 1),
      ArrowDown: -step * (e.shiftKey ? 10 : 1),
      ArrowLeft: -step * (e.shiftKey ? 10 : 1),
      PageUp: big,
      PageDown: -big,
    };
    if (e.key in moves) set(current + moves[e.key], true);
    else if (e.key === "Home") set(min, true);
    else if (e.key === "End") set(max, true);
    else return;
    e.preventDefault();
  };

  /* The wheel turns it while the pointer rests on it or it's focused.
     A page scroll that merely passes over it isn't taken: the pointer
     has to have been on it for a moment first. Bound natively: React's
     wheel listener is passive and can't stop the page scrolling too. */
  const dialRef = useRef<HTMLDivElement>(null);
  const latest = useRef({ current, set, disabled, step });
  useEffect(() => {
    latest.current = { current, set, disabled, step };
  });
  useEffect(() => {
    const el = dialRef.current;
    if (!el) return;
    let since = Infinity;
    const enter = () => (since = performance.now());
    const leave = () => (since = Infinity);
    const onWheel = (e: WheelEvent) => {
      const k = latest.current;
      const settled = performance.now() - since > 250;
      if (k.disabled || (document.activeElement !== el && !settled)) return;
      e.preventDefault();
      k.set(k.current + (e.deltaY < 0 ? k.step : -k.step), true);
    };
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointerleave", leave);
      el.removeEventListener("wheel", onWheel);
    };
  }, []);

  /* − and +: a press is one step, holding it runs */
  const hold = useRef<{ wait?: ReturnType<typeof setTimeout>; run?: ReturnType<typeof setInterval> }>({});
  const stopHold = () => {
    clearTimeout(hold.current.wait);
    clearInterval(hold.current.run);
    hold.current = {};
  };
  useEffect(() => stopHold, []);
  const startHold = (dir: 1 | -1) => (e: React.PointerEvent) => {
    if (disabled || e.button !== 0) return;
    e.preventDefault();
    stopHold();
    latest.current.set(latest.current.current + dir * step, true);
    hold.current.wait = setTimeout(() => {
      hold.current.run = setInterval(() => latest.current.set(latest.current.current + dir * step, true), REPEAT);
    }, HOLD);
  };
  const stepper = (dir: 1 | -1) => {
    const atEnd = dir < 0 ? current <= min : current >= max;
    return (
      <button
        type="button"
        tabIndex={-1}
        aria-label={`${dir < 0 ? "decrease" : "increase"}${label ? ` ${label}` : ""}`}
        disabled={disabled || atEnd}
        onPointerDown={startHold(dir)}
        onPointerUp={stopHold}
        onPointerLeave={stopHold}
        onPointerCancel={stopHold}
        // keyboard and assistive tech press it without a pointer
        onClick={(e) => e.detail === 0 && set(current + dir * step, true)}
        className="grid h-7 w-7 shrink-0 cursor-pointer touch-none select-none place-items-center rounded-8 text-ink-label outline-none transition-[scale,color,opacity] duration-150 pointer-coarse:h-10 pointer-coarse:w-10 hover:text-ink active:scale-90 disabled:cursor-default disabled:opacity-35"
        style={{ background: "var(--face)", boxShadow: "var(--tile-shadow)" }}
      >
        <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
          <path d={dir < 0 ? "M2.5 6h7" : "M2.5 6h7M6 2.5v7"} />
        </svg>
      </button>
    );
  };

  const shown = typeof showValue === "function" ? showValue(current) : showValue ? current : null;
  const dial = px * DIAL;

  return (
    <div className={["group/field inline-flex flex-col items-center gap-2", disabled ? "opacity-40" : "", className].join(" ")}>
      {label && <FieldLabel id={`${uid}-label`}>{label}</FieldLabel>}

      <div
        ref={dialRef}
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-labelledby={label ? `${uid}-label` : undefined}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={current}
        aria-valuetext={typeof shown === "string" || typeof shown === "number" ? String(shown) : undefined}
        aria-disabled={disabled || undefined}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onLostPointerCapture={endDrag}
        onDoubleClick={() => set(initial, true)}
        onKeyDown={onKeyDown}
        className={[
          "group/knob relative grid touch-none select-none place-items-center rounded-full outline-none",
          "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink",
          disabled ? "pointer-events-none" : dragging ? "cursor-grabbing" : "cursor-grab",
        ].join(" ")}
        style={{ width: px, height: px }}
      >
        <svg aria-hidden viewBox="0 0 100 100" className="absolute inset-0 h-full w-full overflow-visible">
          {/* a tick every tenth, the ends and middle a little longer */}
          {Array.from({ length: 11 }, (_, i) => {
            const a = ((START + (i / 10) * SWEEP - 90) * Math.PI) / 180;
            const r2 = i % 5 === 0 ? 46 : 47.2;
            return (
              <line
                key={i}
                x1={fix(50 + Math.cos(a) * 49.6)}
                y1={fix(50 + Math.sin(a) * 49.6)}
                x2={fix(50 + Math.cos(a) * r2)}
                y2={fix(50 + Math.sin(a) * r2)}
                stroke={i / 10 <= t + 0.0001 ? "var(--ink-label)" : "var(--ink-ghost)"}
                strokeWidth="1.2"
                strokeLinecap="round"
                style={{ transition: "stroke 160ms ease-out" }}
              />
            );
          })}
          {/* the groove, and the value lit along it. SVG circles start
              at 3 o'clock; turning 135° puts the start at 7:30.     */}
          <g transform="rotate(135 50 50)">
            <circle
              cx="50"
              cy="50"
              r={R}
              fill="none"
              stroke="color-mix(in oklab, var(--ink) 8%, transparent)"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray={`${RING} ${C}`}
            />
            <circle
              cx="50"
              cy="50"
              r={R}
              fill="none"
              stroke="var(--track-on)"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray={`${t * RING} ${C}`}
              // a round cap would leave a dot at zero
              opacity={t > 0.004 ? 1 : 0}
              style={{
                // follows the hand exactly while turning; glides when set by key or a press on the scale
                transition: dragging ? "none" : "stroke-dasharray 260ms var(--ease-out-soft), opacity 150ms ease-out",
              }}
            />
          </g>
        </svg>

        {/* The dial: a raised face with a ridged rim to take hold of and a
            line cut toward its edge; it settles a little under your hand */}
        <div
          aria-hidden
          className="relative rounded-full"
          style={{
            width: dial,
            height: dial,
            background: "var(--face)",
            boxShadow: dragging ? "var(--face-float-shadow)" : "var(--knob-shadow)",
            transform: `rotate(${angle}deg)`,
            scale: dragging ? "0.97" : "1",
            transition: dragging ? "box-shadow 200ms ease-out, scale 200ms ease-out" : "transform 260ms var(--ease-out-soft), box-shadow 200ms ease-out, scale 260ms var(--ease-spring)",
          }}
        >
          <span
            className="absolute inset-0 rounded-full"
            style={{
              background: "repeating-conic-gradient(from 0deg, color-mix(in oklab, var(--ink) 9%, transparent) 0deg 3deg, transparent 3deg 12deg)",
              WebkitMask: "radial-gradient(circle, transparent 0 66%, #000 68% 100%)",
              mask: "radial-gradient(circle, transparent 0 66%, #000 68% 100%)",
            }}
          />
          <span className="absolute left-1/2 top-[8%] h-[30%] -translate-x-1/2 rounded-full" style={{ width: Math.max(2, px / 34), background: "var(--ink-soft)" }} />
        </div>
      </div>

      {(shown !== null || steppers) && (
        <div className="flex items-center gap-2.5">
          {steppers && stepper(-1)}
          {shown !== null && (
            <span
              aria-hidden
              className={["min-w-[3ch] text-center text-[13px] font-medium tabular-nums transition-colors duration-150", dragging ? "text-ink" : "text-ink-label"].join(" ")}
            >
              {shown}
            </span>
          )}
          {steppers && stepper(1)}
        </div>
      )}
      {name && <input type="hidden" name={name} value={current} />}
    </div>
  );
}
