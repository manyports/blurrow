"use client";

import React, { useRef, useState } from "react";

interface ResizablePanelsProps {
  /** The first pane (left, or top when vertical) */
  first: React.ReactNode;
  /** The second pane */
  second: React.ReactNode;
  direction?: "horizontal" | "vertical";
  /** The first pane's share, in percent */
  defaultSize?: number;
  size?: number;
  onResize?: (size: number) => void;
  /** Neither pane gets smaller than this, in percent */
  minSize?: number;
  /** Read out for the handle */
  label?: string;
  className?: string;
}

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/* Two panes sharing a box, with a handle between them: a groove holding a
   small raised grip that lifts while you drag it. Arrow keys move it,
   home and end push it to the limits, and a double click resets it.  */
export function ResizablePanels({
  first,
  second,
  direction = "horizontal",
  defaultSize = 50,
  size,
  onResize,
  minSize = 15,
  label = "resize panes",
  className = "",
}: ResizablePanelsProps) {
  const row = direction === "horizontal";
  const [internal, setInternal] = useState(clamp(defaultSize, minSize, 100 - minSize));
  const current = size ?? internal;
  const [dragging, setDragging] = useState(false);
  const [glide, setGlide] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  const set = (n: number, smooth: boolean) => {
    const next = clamp(n, minSize, 100 - minSize);
    setGlide(smooth);
    setInternal(next);
    onResize?.(next);
  };

  const fromPointer = (e: React.PointerEvent) => {
    const r = box.current!.getBoundingClientRect();
    return row ? ((e.clientX - r.left) / r.width) * 100 : ((e.clientY - r.top) / r.height) * 100;
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 10 : 2;
    const back = row ? "ArrowLeft" : "ArrowUp";
    const fwd = row ? "ArrowRight" : "ArrowDown";
    if (e.key === back) set(current - step, true);
    else if (e.key === fwd) set(current + step, true);
    else if (e.key === "Home") set(minSize, true);
    else if (e.key === "End") set(100 - minSize, true);
    else if (e.key === "Enter") set(defaultSize, true);
    else return;
    e.preventDefault();
  };

  const ease = glide && !dragging ? "flex-basis 360ms var(--ease-out-soft)" : "none";

  return (
    <div
      ref={box}
      className={[
        "flex overflow-hidden rounded-18 p-1.5",
        row ? "flex-row" : "flex-col",
        dragging ? (row ? "cursor-col-resize select-none" : "cursor-row-resize select-none") : "",
        className,
      ].join(" ")}
      style={{ background: "var(--panel-bezel)", boxShadow: "var(--panel-shadow)" }}
    >
      <div
        className="min-h-0 min-w-0 overflow-auto rounded-13 bg-panel-face scroll-thin"
        style={{ flexBasis: `${current}%`, flexGrow: 0, flexShrink: 0, boxShadow: "var(--panel-face-shadow)", transition: ease }}
      >
        {first}
      </div>

      <div
        role="separator"
        tabIndex={0}
        aria-label={label}
        aria-orientation={row ? "vertical" : "horizontal"}
        aria-valuemin={minSize}
        aria-valuemax={100 - minSize}
        aria-valuenow={Math.round(current)}
        onKeyDown={onKeyDown}
        onDoubleClick={() => set(defaultSize, true)}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          e.preventDefault();
          e.currentTarget.setPointerCapture(e.pointerId);
          e.currentTarget.focus();
          setDragging(true);
        }}
        onPointerMove={(e) => dragging && set(fromPointer(e), false)}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
        className={[
          "group/handle relative flex shrink-0 touch-none items-center justify-center rounded-full outline-none",
          "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ink",
          row ? "w-3 cursor-col-resize" : "h-3 cursor-row-resize",
        ].join(" ")}
      >
        <span
          aria-hidden
          className={["rounded-full transition-[scale,box-shadow,background] duration-200 ease-[var(--ease-spring)]", row ? "h-8 w-[5px]" : "h-[5px] w-8"].join(" ")}
          style={{
            background: dragging ? "var(--face-inverse)" : "var(--face)",
            boxShadow: dragging ? "var(--face-inverse-shadow)" : "var(--key-shadow)",
            scale: dragging ? "1.15" : undefined,
          }}
        />
      </div>

      <div
        className="min-h-0 min-w-0 flex-1 overflow-auto rounded-13 bg-panel-face scroll-thin"
        style={{ boxShadow: "var(--panel-face-shadow)" }}
      >
        {second}
      </div>
    </div>
  );
}
