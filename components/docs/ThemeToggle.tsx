"use client";

import { useEffect, useSyncExternalStore } from "react";
import { applyTheme, readTheme, subscribeTheme, writeTheme, type ThemeChoice } from "@/lib/theme";

const darkQuery = "(prefers-color-scheme: dark)";

function subscribeSystem(cb: () => void) {
  const mq = window.matchMedia(darkQuery);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

/* Whether the page is dark right now: the reader's choice, or light
   when they haven't made one. Read-only; useSiteTheme applies it.  */
export function usePageDark() {
  const choice = useSyncExternalStore(subscribeTheme, readTheme, () => "light" as ThemeChoice);
  const systemDark = useSyncExternalStore(
    subscribeSystem,
    () => window.matchMedia(darkQuery).matches,
    () => false,
  );
  return {
    choice,
    dark: choice === "dark" || (choice === "system" && systemDark),
  };
}

/* Keeps <html data-theme> in step with the reader's choice */
export function useSiteTheme() {
  const { choice, dark } = usePageDark();

  useEffect(() => {
    applyTheme(choice);
  }, [choice]);

  const toggle = () => {
    const next: ThemeChoice = dark ? "light" : "dark";
    writeTheme(next);
  };
  return { dark, choice, toggle, choose: writeTheme };
}

function Sun() {
  return (
    <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" viewBox="0 0 24 24" aria-hidden>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </svg>
  );
}

function Moon() {
  return (
    <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" viewBox="0 0 24 24" aria-hidden>
      <path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7z" />
    </svg>
  );
}

/* A small raised key, like the other keys in the bar. The glyph shows
   the light you're in; pressing it turns the lamp the other way, and
   the two glyphs swap with a quarter turn.                          */
export function ThemeToggle({ dark, onToggle }: { dark: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={dark ? "switch to light theme" : "switch to dark theme"}
      title={dark ? "light theme" : "dark theme"}
      className="relative w-9 h-9 rounded-10 flex items-center justify-center text-ink-label hover:text-ink cursor-pointer active:scale-95 transition-[color,scale] duration-150 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
      style={{ background: "var(--face)", boxShadow: "var(--tile-shadow)" }}
    >
      {[false, true].map((isMoon) => (
        <span
          key={String(isMoon)}
          className="absolute inset-0 flex items-center justify-center"
          style={{
            opacity: dark === isMoon ? 1 : 0,
            transform: dark === isMoon ? "none" : `rotate(${isMoon ? -90 : 90}deg) scale(0.6)`,
            transition: "opacity 200ms ease-out, transform 360ms var(--ease-spring)",
          }}
        >
          {isMoon ? <Moon /> : <Sun />}
        </span>
      ))}
    </button>
  );
}

function Auto() {
  return (
    <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24" aria-hidden>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor" stroke="none" />
    </svg>
  );
}

const lamps: { key: ThemeChoice; label: string; icon: React.ReactNode }[] = [
  { key: "light", label: "light", icon: <Sun /> },
  { key: "dark", label: "dark", icon: <Moon /> },
  { key: "system", label: "auto", icon: <Auto /> },
];

/* The three lamps, side by side in a shallow well: the one that's on
   is a raised face, and it slides to whichever you pick. `full`
   stretches it to its row, for the phone menu.                    */
export function ThemeSwitch({ full = false }: { full?: boolean }) {
  const { choice, choose } = useSiteTheme();
  const at = Math.max(
    0,
    lamps.findIndex((l) => l.key === choice),
  );
  return (
    <div
      role="radiogroup"
      aria-label="theme"
      className={["relative grid grid-cols-3 rounded-12 p-[3px]", full ? "w-full" : "w-[228px]"].join(" ")}
      style={{
        background: "color-mix(in srgb, var(--ink) 4%, transparent)",
        boxShadow: "inset 0 0 0 1px var(--iso-line)",
      }}
    >
      <span
        aria-hidden
        className="absolute bottom-[3px] left-[3px] top-[3px] rounded-9"
        style={{
          width: "calc((100% - 6px) / 3)",
          transform: `translateX(${at * 100}%)`,
          background: "var(--face)",
          boxShadow: "var(--tile-shadow)",
          transition: "transform 380ms var(--ease-spring)",
        }}
      />
      {lamps.map((l) => {
        const on = l.key === choice;
        return (
          <button
            key={l.key}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => choose(l.key)}
            className={[
              "relative flex h-[34px] pointer-coarse:h-11 cursor-pointer items-center justify-center gap-1.5 rounded-9 text-[13px] font-medium outline-none transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ink",
              on ? "text-ink" : "text-ink-faint hover:text-ink-muted",
            ].join(" ")}
          >
            {l.icon}
            {l.label}
          </button>
        );
      })}
    </div>
  );
}
