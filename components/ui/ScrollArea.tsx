"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";

interface ScrollAreaProps {
  children: React.ReactNode;
  /** Which way it scrolls */
  orientation?: "vertical" | "horizontal" | "both";
  /** Caps the height (vertical) before it starts to scroll, e.g. 320 or "40vh" */
  maxHeight?: number | string;
  /** How far the fade reaches into the content, in px */
  fade?: number;
  /** Read out for the scrolling region, so keyboard users know what it holds */
  label?: string;
  className?: string;
}

/* Content that scrolls inside a box. The edges fade only on the sides
   with more to see, so a list never looks finished when it isn't, and
   never looks cut off when it is. The scrollbar is the kit's thin one. */
export function ScrollArea({
  children,
  orientation = "vertical",
  maxHeight,
  fade = 24,
  label,
  className = "",
}: ScrollAreaProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ top: false, bottom: false, left: false, right: false });

  const measure = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const next = {
      top: el.scrollTop > 1,
      bottom: el.scrollTop + el.clientHeight < el.scrollHeight - 1,
      left: el.scrollLeft > 1,
      right: el.scrollLeft + el.clientWidth < el.scrollWidth - 1,
    };
    setEdges((prev) =>
      prev.top === next.top && prev.bottom === next.bottom && prev.left === next.left && prev.right === next.right ? prev : next,
    );
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    measure();
    // Content can grow or shrink without a scroll: a list loads, a panel opens
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    for (const child of Array.from(el.children)) ro.observe(child);
    const mo = new MutationObserver(measure);
    mo.observe(el, { childList: true, subtree: true });
    return () => {
      ro.disconnect();
      mo.disconnect();
    };
  }, [measure]);

  const v = orientation !== "horizontal";
  const h = orientation !== "vertical";
  const len = (on: boolean) => (on ? `${fade}px` : "0px");
  /* Masks fade the content itself, so it works on any background. The
     fade lengths are registered properties (see styles.css), so they
     ease in and out as you reach an end instead of snapping.         */
  const masks = [
    v && "linear-gradient(to bottom, transparent 0, black var(--sa-top), black calc(100% - var(--sa-bottom)), transparent 100%)",
    h && "linear-gradient(to right, transparent 0, black var(--sa-left), black calc(100% - var(--sa-right)), transparent 100%)",
  ].filter(Boolean) as string[];
  const mask = masks.join(", ");
  const scrollable = edges.top || edges.bottom || edges.left || edges.right;

  return (
    <div
      ref={ref}
      onScroll={measure}
      role={label ? "region" : undefined}
      aria-label={label}
      // Focusable only when there's something to scroll, so arrow keys work
      tabIndex={scrollable ? 0 : undefined}
      className={[
        "scroll-thin relative overscroll-contain outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
        v ? "overflow-y-auto" : "overflow-y-hidden",
        h ? "overflow-x-auto" : "overflow-x-hidden",
        className,
      ].join(" ")}
      style={{
        maxHeight,
        ["--sa-top" as string]: len(edges.top),
        ["--sa-bottom" as string]: len(edges.bottom),
        ["--sa-left" as string]: len(edges.left),
        ["--sa-right" as string]: len(edges.right),
        maskImage: mask,
        WebkitMaskImage: mask,
        maskComposite: masks.length > 1 ? "intersect" : undefined,
        WebkitMaskComposite: masks.length > 1 ? "source-in" : undefined,
        transition: "--sa-top 220ms ease-out, --sa-bottom 220ms ease-out, --sa-left 220ms ease-out, --sa-right 220ms ease-out",
      }}
    >
      {children}
    </div>
  );
}
