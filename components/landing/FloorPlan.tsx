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
   the line that adds it to your project.                          */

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

  const pick = (slug: string) => {
    setPicked(slug);
    // on a phone the bench sits above the plan: bring it back into view
    const el = bench.current;
    if (el && window.innerWidth < 1024 && el.getBoundingClientRect().top < 0) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-8">
      {/* The plan */}
      <div
        role="group"
        aria-label="every part in the kit, by category"
        className="grid grid-cols-3 gap-px overflow-hidden rounded-20 sm:grid-cols-6"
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
      <div ref={bench} className="order-first scroll-mt-24 lg:order-none lg:sticky lg:top-24 lg:self-start">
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
              className="mt-4 flex min-h-[320px] items-center justify-center overflow-hidden rounded-12 px-4 py-10 text-[14px] text-ink"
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
