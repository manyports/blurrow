"use client";

import React, { useEffect, useId, useLayoutEffect, useRef, useState } from "react";

export interface NavbarLink {
  key: string;
  label: string;
  href?: string;
}

interface NavbarProps {
  /** The logo or name on the left */
  brand: React.ReactNode;
  links: NavbarLink[];
  /** The key of the page you're on */
  active?: string;
  onSelect?: (key: string) => void;
  /** Buttons on the right: sign in, a theme key, a search field */
  actions?: React.ReactNode;
  /** Render links with your router's link, e.g. next/link's Link */
  linkAs?: React.ElementType;
  /** Stick to the top of the window as the page scrolls */
  sticky?: boolean;
  className?: string;
}

/* A floating bar: the brand, the links in a sunken well with a raised
   thumb under the current page, and actions on the right. On a phone
   it folds to the brand and a menu key; the menu unfolds below it.  */
export function Navbar({
  brand,
  links,
  active,
  onSelect,
  actions,
  linkAs: Link = "a",
  sticky = false,
  className = "",
}: NavbarProps) {
  const uid = useId();
  const [menu, setMenu] = useState(false);
  const [thumb, setThumb] = useState<{ left: number; width: number } | null>(null);
  const [moved, setMoved] = useState(false);
  const refs = useRef<Record<string, HTMLElement | null>>({});
  const well = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLElement>(null);

  const measure = () => {
    const el = active ? refs.current[active] : null;
    setThumb(el ? { left: el.offsetLeft, width: el.offsetWidth } : null);
  };
  // Measured before paint, so the thumb is never seen out of place
  useLayoutEffect(() => {
    measure();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);
  useEffect(() => {
    const ro = new ResizeObserver(measure);
    if (well.current) ro.observe(well.current);
    return () => ro.disconnect();
  });

  // The open menu closes on Escape or a click anywhere else
  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    const onDown = (e: PointerEvent) => !bar.current?.contains(e.target as Node) && setMenu(false);
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [menu]);

  const go = (key: string) => {
    setMoved(true);
    setMenu(false);
    onSelect?.(key);
  };

  const link = (l: NavbarLink, mobile: boolean) => {
    const on = l.key === active;
    return (
      <Link
        key={l.key}
        ref={
          mobile
            ? undefined
            : (el: HTMLElement | null) => {
                refs.current[l.key] = el;
              }
        }
        href={l.href ?? "#"}
        aria-current={on ? "page" : undefined}
        onClick={() => go(l.key)}
        className={[
          "relative z-10 whitespace-nowrap font-medium transition-colors duration-150",
          "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ink",
          mobile ? "rounded-10 px-3 py-2.5 text-[14px]" : "rounded-9 px-3.5 py-1.5 text-[13px]",
          on ? "text-ink" : "text-ink-muted hover:text-ink-soft",
          mobile && on ? "bg-surface-active" : "",
        ].join(" ")}
      >
        {l.label}
      </Link>
    );
  };

  return (
    <header
      ref={bar}
      className={["z-40 w-full rounded-20 p-1.5", sticky ? "sticky top-3" : "relative", className].join(" ")}
      style={{ background: "var(--panel-bezel)", boxShadow: "var(--panel-shadow)" }}
    >
      <div className="rounded-15 bg-panel-face" style={{ boxShadow: "var(--panel-face-shadow)" }}>
        <div className="flex h-12 items-center gap-3 pl-4 pr-2">
          <div className="flex shrink-0 items-center gap-2 text-[14px] font-semibold tracking-[-0.01em] text-ink">{brand}</div>

          <nav aria-label="main" className="hidden flex-1 justify-center sm:flex">
            <div
              ref={well}
              className="relative flex items-center rounded-13 p-1"
              style={{ background: "var(--well)", boxShadow: "var(--well-shadow)" }}
            >
              {thumb && (
                <span
                  aria-hidden
                  className="pointer-events-none absolute bottom-1 left-0 top-1 rounded-9"
                  style={{
                    width: thumb.width,
                    transform: `translateX(${thumb.left}px)`,
                    background: "var(--face)",
                    boxShadow: "var(--thumb-shadow)",
                    transition: moved
                      ? "transform 360ms var(--ease-spring-gentle), width 360ms var(--ease-spring-gentle)"
                      : "none",
                  }}
                />
              )}
              {links.map((l) => link(l, false))}
            </div>
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-2 sm:ml-0">
            {actions}
            <button
              type="button"
              aria-expanded={menu}
              aria-controls={`${uid}-menu`}
              aria-label={menu ? "close menu" : "open menu"}
              onClick={() => setMenu((m) => !m)}
              className="grid h-9 w-9 cursor-pointer place-items-center rounded-10 text-ink-soft transition-[scale] duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink sm:hidden"
              style={{ background: "var(--face)", boxShadow: "var(--key-shadow)" }}
            >
              {/* Two bars that turn into a cross */}
              <span aria-hidden className="relative block h-3 w-4">
                <span
                  className="absolute left-0 h-[1.75px] w-4 rounded-full bg-current"
                  style={{ top: menu ? 5 : 2, transform: menu ? "rotate(45deg)" : "none", transition: "transform 300ms var(--ease-spring), top 200ms var(--ease-out-soft)" }}
                />
                <span
                  className="absolute left-0 h-[1.75px] w-4 rounded-full bg-current"
                  style={{ top: menu ? 5 : 8, transform: menu ? "rotate(-45deg)" : "none", transition: "transform 300ms var(--ease-spring), top 200ms var(--ease-out-soft)" }}
                />
              </span>
            </button>
          </div>
        </div>

        {/* The phone menu unfolds under the bar */}
        <div
          id={`${uid}-menu`}
          inert={!menu}
          className="sm:hidden"
          style={{
            display: "grid",
            gridTemplateRows: menu ? "1fr" : "0fr",
            transition: menu ? "grid-template-rows 360ms var(--ease-out-soft)" : "grid-template-rows 260ms var(--ease-glide)",
          }}
        >
          <div className="overflow-hidden">
            <nav
              aria-label="main"
              className="flex flex-col gap-0.5 px-2 pb-2 pt-1"
              style={{
                opacity: menu ? 1 : 0,
                transform: menu ? "none" : "translateY(-6px)",
                transition: menu
                  ? "opacity 240ms ease-out 60ms, transform 360ms var(--ease-out-soft)"
                  : "opacity 120ms var(--ease-in-soft), transform 200ms var(--ease-in-soft)",
              }}
            >
              {links.map((l) => link(l, true))}
            </nav>
          </div>
        </div>
      </div>
    </header>
  );
}
