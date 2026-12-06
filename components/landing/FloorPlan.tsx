"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { pkg } from "@/lib/site";
import { CopyCommand } from "./CopyCommand";
import { categoryHue } from "./iso";

/* ── The floor plan ─────────────────────────────────────────────────
   The hero's floor seen from straight above: every part in the kit is a
   tile, laid in runs by category and coloured the way the hero colours
   it, so the whole kit fits in one look. Pick a tile and the part
   stands up off the floor and onto the bench beside it, working, with
   the line that adds it to your project.

   On a phone the plan is too many tiles to scroll past, so it folds to
   a picker that sits right over the bench: the rooms as a row of tabs
   you swipe along, and the parts in the chosen room as keys. On a
   tablet the plan and the bench sit side by side, as on a desk.  */

export interface PlanPart {
  slug: string;
  name: string;
  category: string;
  description: string;
  /** needs a bigger stage than most (cards, tables, carousels) */
  large: boolean;
  demo: React.ReactNode;
}

export function FloorPlan({ parts, categories, start = "knob" }: { parts: PlanPart[]; categories: readonly string[]; start?: string }) {
  const [picked, setPicked] = useState(start);
  const bench = useRef<HTMLDivElement>(null);
  const part = parts.find((p) => p.slug === picked) ?? parts[0];
  const hue = categoryHue[part.category] ?? "sand";
  // the room the phone's picker is showing; it starts on the picked part's
  const [room, setRoom] = useState(part.category);
  const roomParts = parts.filter((p) => p.category === room);

  const pick = (slug: string) => {
    setPicked(slug);
    // on a phone the bench is under the picker: if it's mostly out of sight, bring it up
    const el = bench.current;
    if (!el || window.innerWidth >= 768) return;
    const top = el.getBoundingClientRect().top;
    if (top < 0 || top > window.innerHeight * 0.6) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-8">
      {/* The phone's picker: the rooms as tabs, then the parts in the one chosen */}
      <div className="md:hidden">
        <div role="tablist" aria-label="categories" className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-2 overflow-x-auto px-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {categories.map((cat) => {
            const h = categoryHue[cat] ?? "sand";
            const on = cat === room;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={on}
                aria-controls="plan-room"
                onClick={(e) => {
                  setRoom(cat);
                  e.currentTarget.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" });
                }}
                className={[
                  "flex h-11 shrink-0 snap-start cursor-pointer items-center gap-2 rounded-12 px-3.5 text-[14px] outline-none transition-[background-color,box-shadow,color] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
                  on ? "font-medium text-ink" : "text-ink-body",
                ].join(" ")}
                style={{ background: on ? `var(--iso-${h}-2)` : `var(--iso-${h})`, boxShadow: on ? "var(--tile-shadow)" : "none" }}
              >
                {cat}
                <span className="text-[12px] tabular-nums text-ink-muted">{parts.filter((p) => p.category === cat).length}</span>
              </button>
            );
          })}
        </div>
        <div id="plan-room" role="tabpanel" aria-label={room} className="mt-2 flex flex-wrap gap-2">
          {roomParts.map((p) => {
            const on = p.slug === part.slug;
            const h = categoryHue[p.category] ?? "sand";
            return (
              <button
                key={p.slug}
                type="button"
                aria-pressed={on}
                onClick={() => pick(p.slug)}
                className={[
                  "h-11 cursor-pointer rounded-12 px-3.5 text-[14px] outline-none transition-[transform,box-shadow,background-color] duration-200 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
                  on ? "font-medium text-ink" : "text-ink-body",
                ].join(" ")}
                style={{ background: on ? "var(--panel-face)" : `var(--iso-${h})`, boxShadow: on ? "var(--tile-shadow)" : "inset 0 0 0 1px var(--iso-side)", transitionTimingFunction: "var(--ease-spring)" }}
              >
                {p.name}
              </button>
            );
          })}
          <a href="#request" className="flex h-11 items-center px-2 text-[14px] font-medium text-ink-muted">
            a part you need? →
          </a>
        </div>
      </div>

      {/* The plan */}
      <div
        role="group"
        aria-label="every part in the kit, by category"
        className="hidden grid-cols-3 content-start gap-px self-start overflow-hidden rounded-20 md:grid lg:grid-cols-6"
        style={{ background: "var(--iso-line)", boxShadow: "0 0 0 1px var(--iso-line)" }}
      >
        {categories.map((cat) => {
          const h = categoryHue[cat] ?? "sand";
          const inRoom = parts.filter((p) => p.category === cat);
          return [
            // the room's name, stamped on its first tile
            <div key={cat} className="flex min-h-[68px] flex-col justify-between p-3" style={{ background: `var(--iso-${h}-2)` }}>
              <span className="text-[13px] font-semibold leading-tight text-ink">{cat}</span>
              <span className="text-[12px] tabular-nums text-ink-muted">{inRoom.length}</span>
            </div>,
            ...inRoom.map((p) => {
              const on = p.slug === part.slug;
              return (
                <button
                  key={p.slug}
                  type="button"
                  aria-pressed={on}
                  onClick={() => pick(p.slug)}
                  className={[
                    "relative min-h-[68px] cursor-pointer p-3 text-left text-[13px] leading-[1.3] outline-none transition-[transform,box-shadow,background-color,color] duration-200 focus-visible:z-20 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink",
                    on ? "z-10 font-medium text-ink" : "text-ink-body hover:text-ink",
                  ].join(" ")}
                  style={{
                    background: on ? "var(--panel-face)" : `var(--iso-${h})`,
                    boxShadow: on ? "var(--tile-shadow)" : "none",
                    transform: on ? "translateY(-2px)" : "none",
                    transitionTimingFunction: "var(--ease-spring)",
                  }}
                >
                  {p.name}
                </button>
              );
            }),
          ];
        })}
        {/* the tile nobody has made yet */}
        <a
          href="#request"
          className="col-span-3 flex min-h-[68px] flex-col justify-between p-3 text-[13px] leading-[1.3] text-ink-muted outline-none transition-colors hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink"
          style={{ background: "repeating-linear-gradient(135deg, var(--iso-floor) 0 6px, var(--iso-line) 6px 7px)" }}
        >
          <span>a part you need?</span>
          <span className="font-medium text-ink">ask for it →</span>
        </a>
      </div>

      {/* The bench: the picked part, standing up and working */}
      <div ref={bench} className="scroll-mt-20 md:sticky md:top-20 md:self-start lg:top-24">
        <div className="rounded-20 p-1.5" style={{ background: "var(--card-bezel)", boxShadow: "var(--card-shadow)" }}>
          <div className="rounded-15 p-4 sm:p-5" style={{ background: "var(--panel-face)", boxShadow: "var(--card-face-shadow)" }}>
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="flex items-center gap-2 text-[12.5px] font-medium text-ink-muted">
                  <span aria-hidden className="h-2.5 w-2.5 rounded-3" style={{ background: `var(--iso-${hue}-2)`, boxShadow: "inset 0 0 0 1px var(--iso-side)" }} />
                  {part.category}
                </p>
                <p className="mt-1.5 text-[22px] font-medium tracking-[-0.02em] text-ink">{part.name}</p>
              </div>
              <Link href={`/docs/components/${part.slug}`} className="link-slide mt-6 shrink-0 text-[13.5px] font-medium text-ink">
                open docs →
              </Link>
            </div>
            <p className="mt-1 text-[14px] leading-[1.55] text-ink-muted text-pretty">{part.description}</p>

            {/* the stage: the page's own grey, sunk into the bench, cut in astana like every demo */}
            <div
              key={part.slug}
              data-variant="astana"
              className="mt-4 flex min-h-[260px] items-center justify-center overflow-hidden rounded-12 px-4 py-8 text-[14px] text-ink sm:min-h-[320px] sm:py-10"
              style={{ background: "var(--page)", boxShadow: "var(--stage-shadow)", animation: "menu-item-in 320ms var(--ease-out-soft) both" }}
            >
              <div className="flex w-full justify-center" style={part.large ? { zoom: 0.8 } : undefined}>
                {part.demo}
              </div>
            </div>

            <div className="mt-4">
              <CopyCommand command={`npx ${pkg} add ${part.slug}`} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
