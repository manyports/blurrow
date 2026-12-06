"use client";

import Link from "next/link";
import { BrandMark } from "@/components/docs/BrandMark";
import { Swatch } from "@/components/docs/Swatch";
import { ThemeSwitch } from "@/components/docs/ThemeToggle";
import { getEntry } from "@/lib/registry";
import { author, npmUrl, repo } from "@/lib/site";
import { FooterFloor } from "./FooterFloor";

/* ── Footer ─────────────────────────────────────────────────────────
   The floor with the name on it, and then the same floor seen from
   straight above, the way the parts plan shows it: hairline tiles,
   a coloured tile naming each run, and links that rise like keys
   when you point at them.                                         */

interface Run {
  title: string;
  /** components are the whole kit; anything else isn't a category, so it stays ink */
  kit?: boolean;
  links: { label: string; href: string; out?: boolean; category?: string }[];
}

/* a component's link, with its category from the registry, so its colour is the one it has everywhere */
const popular = (slug: string) => ({ label: slug, href: `/docs/components/${slug}`, category: getEntry(slug)?.category });

const runs: Run[] = [
  {
    title: "docs",
    links: [
      { label: "introduction", href: "/docs" },
      { label: "installation", href: "/docs/installation" },
      { label: "all components", href: "/docs/components" },
      { label: "privacy", href: "/privacy" },
    ],
  },
  {
    title: "popular",
    kit: true,
    links: [
      popular("button"),
      popular("input"),
      popular("tabs"),
      popular("toast"),
    ],
  },
  {
    title: "elsewhere",
    links: [
      { label: "github", href: repo.url, out: true },
      { label: "npm", href: npmUrl, out: true },
      { label: author.siteLabel, href: author.site, out: true },
      {
        label: "mit license",
        href: `${repo.url}/blob/main/LICENSE`,
        out: true,
      },
    ],
  },
];

const tile = "flex min-h-[52px] items-center p-3 sm:px-4";

function LinkTile({ label, href, out, category }: Run["links"][number]) {
  const cls = [
    tile,
    "group relative justify-between gap-2 text-[13.5px] text-ink-label outline-none transition-[transform,box-shadow,background-color,color] duration-200 hover:z-10 hover:-translate-y-0.5 hover:text-ink focus-visible:z-20 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink sm:text-[14px]",
    "bg-[var(--iso-floor)] hover:bg-[var(--panel-face)] hover:shadow-[var(--tile-shadow)]",
  ].join(" ");
  const arrow = (
    <span aria-hidden className="text-ink-faint opacity-0 transition-opacity duration-200 group-hover:opacity-100 max-sm:hidden">
      {out ? "↗" : "→"}
    </span>
  );
  const style = { transitionTimingFunction: "var(--ease-spring)" };
  return out ? (
    <a href={href} target="_blank" rel="noopener" className={cls} style={style}>
      <span className="flex min-w-0 items-center gap-2.5">
        {category && <Swatch category={category} />}
        <span className="truncate">{label}</span>
      </span>
      {arrow}
    </a>
  ) : (
    <Link href={href} className={cls} style={style}>
      <span className="flex min-w-0 items-center gap-2.5">
        {category && <Swatch category={category} />}
        <span className="truncate">{label}</span>
      </span>
      {arrow}
    </Link>
  );
}

/* On the landing page the footer opens with the floor the page started
   on, with the name set in it; elsewhere it's the plan alone, under a
   hairline.                                                       */
export function Footer({ floor = true }: { floor?: boolean }) {
  return (
    <footer
      className={floor ? "mt-16 sm:mt-24" : "mt-8 pt-10 sm:pt-12"}
      style={
        floor
          ? {
              background: "linear-gradient(to bottom, transparent, var(--iso-floor) 180px)",
            }
          : {
              background: "var(--iso-floor)",
              boxShadow: "inset 0 1px 0 var(--iso-line)",
            }
      }
    >
      {floor && <FooterFloor />}

      <div className="mx-auto max-w-[1240px] px-4 pb-10 sm:px-6 sm:pb-14">
        <div className="grid grid-cols-3 gap-px lg:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))]" style={{ background: "var(--iso-line)" }}>
          {/* the name and who made it */}
          <div className="col-span-3 flex flex-col gap-4 py-6 pr-6 lg:col-span-1 lg:pt-2" style={{ background: "var(--iso-floor)" }}>
            <a
              href="#"
              data-brand
              aria-label="blurrow/ui, back to the top"
              className="flex w-fit items-center gap-3 outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
            >
              <BrandMark size={36} />
              <span className="text-[26px] font-medium leading-none tracking-[-0.04em] text-ink">
                blurrow<span className="text-ink-faint">/ui</span>
              </span>
            </a>
            <p className="max-w-[40ch] text-[14.5px] leading-[1.6] text-ink-muted text-pretty">
              made with care by{" "}
              <a href={author.site} target="_blank" rel="noopener" className="link-slide text-ink">
                {author.handle}
              </a>
              . it&apos;s open source, so if something feels off, or wonderful,{" "}
              <a href={`${repo.url}/issues/new`} target="_blank" rel="noopener" className="link-slide text-ink">
                open an issue
              </a>{" "}
              and tell me about it.
            </p>
            <p className="text-[12.5px] text-ink-faint">mit licensed, free for anything you build</p>
            {/* the lamp, chosen down here, and the way back up */}
            <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-4">
              <ThemeSwitch />
              <a href="#" className="shrink-0 text-[12.5px] text-ink-faint transition-colors hover:text-ink">
                back to the top ↑
              </a>
            </div>
          </div>

          {/* the runs of links; colour only where it names a category (lib/hues). The
              grid has lines only between its cells, so its edges stay open */}
          {runs.map((run) => (
            <nav key={run.title} aria-label={run.title} className="flex flex-col gap-px">
              <p className={[tile, "gap-2.5 text-[13px] font-semibold text-ink"].join(" ")} style={{ background: "var(--iso-floor)" }}>
                <Swatch kit={run.kit} size={12} />
                {run.title}
              </p>
              {run.links.map((l) => (
                <LinkTile key={l.href} {...l} />
              ))}
            </nav>
          ))}
        </div>
      </div>
    </footer>
  );
}
