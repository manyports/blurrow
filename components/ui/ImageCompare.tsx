"use client";

import React, { useRef, useState } from "react";

interface ImageCompareProps {
  /** Shown on the left: an <img>, a <video>, anything that fills its box */
  before: React.ReactNode;
  /** Shown on the right, revealed as the divider moves left */
  after: React.ReactNode;
  beforeLabel?: string;
  afterLabel?: string;
  /** Where the divider starts, 0–100 */
  defaultPosition?: number;
  /** The box's shape, e.g. "16 / 9" */
  aspectRatio?: string;
  /** Read out for the divider */
  label?: string;
  className?: string;
}

const clamp = (n: number) => Math.min(100, Math.max(0, n));

/* Two images in one frame, split by a divider you drag. A click anywhere
   sends the divider gliding there; a drag follows the pointer exactly.
   The grip is a slider for keyboards: arrows nudge, shift moves ten. */
export function ImageCompare({
  before,
  after,
  beforeLabel = "before",
  afterLabel = "after",
  defaultPosition = 50,
  aspectRatio = "16 / 10",
  label = "comparison divider",
  className = "",
}: ImageCompareProps) {
  const [pos, setPos] = useState(clamp(defaultPosition));
  const [dragging, setDragging] = useState(false);
  const [glide, setGlide] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const grip = useRef<HTMLDivElement>(null);
  const start = useRef<{ x: number; moved: boolean } | null>(null);

  const at = (clientX: number) => {
    const r = box.current!.getBoundingClientRect();
    return clamp(((clientX - r.left) / r.width) * 100);
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    start.current = { x: e.clientX, moved: false };
    grip.current?.focus({ preventScroll: true });
    // Pressing on the grip itself shouldn't make it jump
    if (!grip.current?.contains(e.target as Node)) {
      setGlide(true);
      setPos(at(e.clientX));
    }
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const s = start.current;
    if (!s) return;
    if (!s.moved && Math.abs(e.clientX - s.x) < 3) return;
    s.moved = true;
    setGlide(false);
    setDragging(true);
    setPos(at(e.clientX));
  };
  const end = () => {
    start.current = null;
    setDragging(false);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 10 : 2;
    const moves: Record<string, number> = { ArrowLeft: -step, ArrowDown: -step, ArrowRight: step, ArrowUp: step };
    let next: number | null = null;
    if (e.key in moves) next = pos + moves[e.key];
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = 100;
    if (next === null) return;
    e.preventDefault();
    setGlide(true);
    setPos(clamp(next));
  };

  const motion = glide && !dragging ? "420ms var(--ease-out-soft)" : "0ms";
  const tag = "pointer-events-none absolute top-3 rounded-full px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-md transition-opacity duration-200";

  return (
    <div className={["rounded-22 p-1.5", className].join(" ")} style={{ background: "var(--panel-bezel)", boxShadow: "var(--panel-shadow)" }}>
      <div
        ref={box}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={end}
        onPointerCancel={end}
        className={["relative touch-none select-none overflow-hidden rounded-17 [&_img]:h-full [&_img]:w-full [&_img]:object-cover", dragging ? "cursor-grabbing" : "cursor-ew-resize"].join(" ")}
        style={{ aspectRatio, background: "var(--media-well)" }}
      >
        <div className="absolute inset-0">{before}</div>
        <div
          className="absolute inset-0"
          style={{ clipPath: `inset(0 0 0 ${pos}%)`, transition: `clip-path ${motion}` }}
        >
          {after}
        </div>

        <span className={[tag, "left-3"].join(" ")} style={{ background: "rgba(0,0,0,0.38)", opacity: pos < 18 ? 0 : 1 }}>
          {beforeLabel}
        </span>
        <span className={[tag, "right-3"].join(" ")} style={{ background: "rgba(0,0,0,0.38)", opacity: pos > 82 ? 0 : 1 }}>
          {afterLabel}
        </span>

        {/* The divider: a bright hairline with a raised grip on it */}
        <div
          className="pointer-events-none absolute inset-y-0 w-0"
          style={{ left: `${pos}%`, transition: `left ${motion}` }}
        >
          <span className="absolute inset-y-0 -left-px w-[2px] bg-white/90" style={{ boxShadow: "0 0 8px rgba(0,0,0,0.25)" }} />
          <div
            ref={grip}
            role="slider"
            tabIndex={0}
            aria-label={label}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(pos)}
            aria-valuetext={`${Math.round(pos)}% ${beforeLabel}`}
            onKeyDown={onKeyDown}
            className={[
              "pointer-events-auto absolute left-0 top-1/2 grid h-10 w-10 cursor-grab place-items-center rounded-full text-ink-muted outline-none",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white",
              dragging ? "cursor-grabbing" : "",
            ].join(" ")}
            style={{
              background: "var(--face)",
              boxShadow: dragging ? "var(--face-float-shadow)" : "var(--knob-shadow)",
              transform: `translate(-50%, -50%) scale(${dragging ? 1.08 : 1})`,
              transition: "transform 260ms var(--ease-spring), box-shadow 200ms ease-out",
            }}
          >
            <svg aria-hidden width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.25" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 7l-5 5 5 5M15 7l5 5-5 5" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}
