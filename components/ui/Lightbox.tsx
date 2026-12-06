"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { CloseButton } from "./CloseButton";
import { LAYER, Portal } from "./Floating";
import { useModalBehavior } from "./useModalBehavior";

export interface LightboxImage {
  src: string;
  alt: string;
  /** A smaller file for the grid; the full src is used when it's left out */
  thumb?: string;
  caption?: string;
}

interface LightboxProps {
  images: LightboxImage[];
  /** Thumbnails per row */
  columns?: number;
  /** The thumbnails' shape, e.g. "1 / 1" or "4 / 3" */
  aspectRatio?: string;
  className?: string;
}

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

const PAD = 24;
const FOOT = 64;
const RADIUS = 14;
/* A radius read through the kit's cut (see Cuts in styles.css) */
const cut = (px: number) => `min(${px}px, calc(${px}px * var(--corner-scale, 1) + var(--corner-base, 0px)))`;

/* The largest box with the image's shape that fits the window */
function fit(ratio: number): Box {
  const vw = window.innerWidth - PAD * 2;
  const vh = window.innerHeight - PAD * 2 - FOOT;
  const w = Math.min(vw, vh * ratio);
  const h = w / ratio;
  return { x: (window.innerWidth - w) / 2, y: PAD + (vh - h) / 2, w, h };
}

/* How to draw the full-size image so it sits exactly over its thumbnail:
   scaled evenly to cover the thumbnail, then clipped to its edges. Both
   undo themselves together, so the crop opens out as the image grows
   and nothing is ever stretched.                                    */
function over(thumb: DOMRect, box: Box) {
  const s = Math.max(thumb.width / box.w, thumb.height / box.h);
  const dx = thumb.left + thumb.width / 2 - (box.x + box.w / 2);
  const dy = thumb.top + thumb.height / 2 - (box.y + box.h / 2);
  const ix = Math.max(0, (box.w - thumb.width / s) / 2);
  const iy = Math.max(0, (box.h - thumb.height / s) / 2);
  return {
    transform: `translate(${dx}px, ${dy}px) scale(${s})`,
    clip: `inset(${iy}px ${ix}px round ${cut(RADIUS / s)})`,
  };
}

/* A grid of thumbnails; a click lifts one out and opens it to fill the
   window, and closing puts it back where it came from. Arrow keys page
   through, Escape closes, and focus returns to the thumbnail.       */
export function Lightbox({ images, columns = 3, aspectRatio = "1 / 1", className = "" }: LightboxProps) {
  const [index, setIndex] = useState<number | null>(null);
  const [full, setFull] = useState(false);
  const [closing, setClosing] = useState(false);
  const [box, setBox] = useState<Box | null>(null);
  const [start, setStart] = useState<{ transform: string; clip: string } | null>(null);
  const [turn, setTurn] = useState(0);
  const thumbs = useRef<(HTMLImageElement | null)[]>([]);
  const dialog = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const ratioOf = (i: number) => {
    const t = thumbs.current[i];
    if (t?.naturalWidth) return t.naturalWidth / t.naturalHeight;
    const r = t?.getBoundingClientRect();
    return r ? r.width / r.height : 1;
  };

  const place = useCallback((i: number) => {
    const b = fit(ratioOf(i));
    const t = thumbs.current[i]?.getBoundingClientRect();
    setBox(b);
    setStart(t ? over(t, b) : null);
    return b;
  }, []);

  const open = (i: number) => {
    if (timer.current) clearTimeout(timer.current);
    place(i);
    setClosing(false);
    setFull(false);
    setIndex(i);
    requestAnimationFrame(() => requestAnimationFrame(() => setFull(true)));
  };

  const close = useCallback(() => {
    if (index === null || closing) return;
    // The thumbnail may have moved (a resize), so aim at where it is now
    place(index);
    setClosing(true);
    setFull(false);
    timer.current = setTimeout(() => {
      setIndex(null);
      setClosing(false);
    }, 340);
  }, [index, closing, place]);

  const go = useCallback(
    (dir: 1 | -1) => {
      if (index === null || closing) return;
      const next = (index + dir + images.length) % images.length;
      place(next);
      setTurn(dir);
      setIndex(next);
    },
    [index, closing, images.length, place],
  );

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
    };
    const onResize = () => place(index);
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [index, go, place]);

  useModalBehavior({ open: index !== null && !closing, ready: full, ref: dialog, onClose: close });

  const img = index !== null ? images[index] : null;
  const morph = closing ? "340ms var(--ease-glide)" : "480ms var(--ease-spring-gentle)";

  return (
    <>
      <div className={["grid gap-2", className].join(" ")} style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
        {images.map((im, i) => (
          <button
            key={im.src + i}
            type="button"
            aria-label={`open ${im.alt}`}
            onClick={() => open(i)}
            className="group/thumb relative cursor-zoom-in overflow-hidden rounded-14 p-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            style={{ background: "var(--panel-bezel)", boxShadow: "var(--panel-shadow)" }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              ref={(el) => {
                thumbs.current[i] = el;
              }}
              src={im.thumb ?? im.src}
              alt=""
              draggable={false}
              className="block w-full rounded-10 object-cover transition-[scale,opacity] duration-300 ease-[var(--ease-out-soft)] group-hover/thumb:scale-[1.03]"
              // The thumbnail steps out while its full-size copy is up
              style={{ aspectRatio, background: "var(--media-well)", opacity: index === i ? 0 : 1, transitionDuration: index === i ? "0ms" : undefined }}
            />
          </button>
        ))}
      </div>

      {img && box && (
        <Portal>
          <div
            ref={dialog}
            role="dialog"
            aria-modal="true"
            aria-label={img.alt}
            className="fixed inset-0"
            style={{ zIndex: LAYER.dialog }}
          >
            <div
              aria-hidden
              onClick={close}
              className="absolute inset-0 backdrop-blur-[8px]"
              style={{
                background: "var(--scrim)",
                opacity: full ? 1 : 0,
                transition: full ? "opacity 320ms var(--ease-out-soft)" : "opacity 280ms var(--ease-in-soft)",
              }}
            />

            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              key={index}
              src={img.src}
              alt={img.alt}
              draggable={false}
              onClick={close}
              className={["fixed cursor-zoom-out select-none object-contain", turn && full ? (turn > 0 ? "animate-tab-slide-right" : "animate-tab-slide-left") : ""].join(" ")}
              style={{
                left: box.x,
                top: box.y,
                width: box.w,
                height: box.h,
                transform: full || !start ? "none" : start.transform,
                clipPath: full || !start ? `inset(0px 0px round ${cut(RADIUS)})` : start.clip,
                boxShadow: full ? "0 30px 80px -20px rgba(0,0,0,0.45)" : "none",
                transition: `transform ${morph}, clip-path ${morph}, box-shadow 300ms ease-out`,
                willChange: "transform, clip-path",
              }}
            />

            <div
              className="pointer-events-none fixed inset-x-0 bottom-0 flex items-center justify-between gap-4 px-6 pb-5"
              style={{
                height: FOOT + PAD,
                opacity: full ? 1 : 0,
                transform: full ? "none" : "translateY(8px)",
                transition: full ? "opacity 260ms ease-out 140ms, transform 360ms var(--ease-out-soft) 140ms" : "opacity 120ms var(--ease-in-soft), transform 120ms var(--ease-in-soft)",
              }}
            >
              <div className="pointer-events-auto flex items-center gap-2">
                {images.length > 1 && (
                  <>
                    <NavKey label="previous image" onClick={() => go(-1)} d="M15 18l-6-6 6-6" />
                    <NavKey label="next image" onClick={() => go(1)} d="M9 18l6-6-6-6" />
                  </>
                )}
              </div>
              <p className="min-w-0 flex-1 truncate text-center text-[13px] font-medium text-ink">{img.caption ?? ""}</p>
              <div className="pointer-events-auto flex items-center gap-3">
                {images.length > 1 && (
                  <span className="text-[12px] tabular-nums text-ink-muted">
                    {index! + 1} / {images.length}
                  </span>
                )}
                <CloseButton label="close" onClick={close} />
              </div>
            </div>
          </div>
        </Portal>
      )}
    </>
  );
}

function NavKey({ label, onClick, d }: { label: string; onClick: () => void; d: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="grid h-9 w-9 cursor-pointer place-items-center rounded-full text-ink-soft transition-[scale,color] duration-150 hover:text-ink active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
      style={{ background: "var(--face)", boxShadow: "var(--key-shadow)" }}
    >
      <svg aria-hidden width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.25" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d={d} />
      </svg>
    </button>
  );
}
