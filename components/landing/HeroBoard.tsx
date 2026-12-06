"use client";

import Link from "next/link";
import { LinkButton } from "@/components/docs/LinkButton";
import { HoldButton } from "@/components/ui/ConfirmDialog";
import { Knob } from "@/components/ui/Knob";
import { Meter } from "@/components/ui/Meter";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Sparkline } from "@/components/ui/Sparkline";
import { Stat } from "@/components/ui/Stat";
import { Toggle } from "@/components/ui/Toggle";
import { useToast } from "@/components/ui/Toast";

/* ── The mosaic ───────────────────────────────────────────────────────
   One sheet, cut into tiles by hairlines: no gaps and no holes, so
   every rectangle shares its edges with the ones around it. Three kinds of tile, all the same material: the
   pitch, a live part with its name in the corner, and a part's name on
   its own that takes you to its page. On a desk it's 12 columns by 5
   rows and every cell is used exactly once; on a phone it stacks two
   wide.                                                            */

const tile = "flex bg-panel-face";

/* Where each tile sits on the desk grid: [column start, column end, row start, row end] */
const at = (c1: number, c2: number, r1: number, r2: number) =>
  ({ "--c": `${c1} / ${c2}`, "--r": `${r1} / ${r2}` }) as React.CSSProperties;
const placed = "lg:[grid-column:var(--c)] lg:[grid-row:var(--r)]";

/* Lettering pressed into the tile, naming the part on it */
function Label({ children }: { children: React.ReactNode }) {
  return (
    <span className="text-[11.5px] font-medium tracking-[0.05em] text-ink-faint" style={{ textShadow: "var(--emboss-soft)" }}>
      {children}
    </span>
  );
}

/* A live part: the component in the middle, its name in the corner. The
   tile itself isn't a link, so the part can be used; the name is.  */
function Part({ name, slug, style, children }: { name: string; slug: string; style: React.CSSProperties; children: React.ReactNode }) {
  return (
    <div className={[tile, "relative col-span-2 min-h-[200px] flex-col items-center justify-center p-6 pb-10 lg:min-h-0", placed].join(" ")} style={style}>
      {children}
      <Link href={`/docs/components/${slug}`} className="absolute bottom-3 left-4 rounded-4 focus-visible:outline-2 focus-visible:outline-ink">
        <Label>{name}</Label>
      </Link>
    </div>
  );
}

/* A part's name, set large, taking you to its page */
function Name({ name, slug, style }: { name: string; slug: string; style: React.CSSProperties }) {
  return (
    <Link
      href={`/docs/components/${slug}`}
      className={[
        tile,
        "min-h-[96px] items-center justify-center px-3 text-center text-[clamp(17px,1.6vw,22px)] font-medium tracking-[-0.03em] text-ink transition-colors duration-200",
        "hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink lg:min-h-0",
        placed,
      ].join(" ")}
      style={style}
    >
      {name}
    </Link>
  );
}

export function HeroBoard({ count }: { count: number }) {
  const { toast } = useToast();

  return (
    <div className="grid grid-cols-2 gap-px overflow-hidden rounded-10 border border-line bg-line lg:grid-cols-12 lg:grid-rows-[repeat(5,120px)]">
      {/* the pitch */}
      <div className={[tile, "col-span-2 flex-col justify-between gap-8 p-6 sm:p-7", placed].join(" ")} style={at(1, 6, 1, 3)}>
        <p className="max-w-[36ch] text-[17px] leading-[1.55] text-ink-body text-pretty">
          {count} react components for tailwind, cut from the same few materials and lit by one lamp. free and open
          source.
        </p>
        <div className="flex flex-wrap gap-2.5">
          <LinkButton href="/docs/installation" variant="primary">
            get started
          </LinkButton>
          <LinkButton href="/docs/components" variant="secondary">
            browse components
          </LinkButton>
        </div>
      </div>

      <Part name="knob" slug="knob" style={at(6, 9, 1, 4)}>
        <Knob size="lg" label="volume" defaultValue={62} showValue={(v) => `${v}%`} />
      </Part>

      {/* the number and its line sit straight on the tile: no card inside a card */}
      <Part name="stat · sparkline" slug="sparkline" style={at(9, 13, 1, 3)}>
        <div className="flex w-full max-w-[320px] flex-col gap-3">
          <Stat value="24,891" label="monthly visitors" trend="↑ 12.4%" />
          <Sparkline data={[22, 28, 26, 35, 40, 38, 52, 48, 60, 58, 72]} height={64} label="visitors, up 12.4% this month" />
        </div>
      </Part>

      <Part name="toggle" slug="toggle" style={at(1, 4, 3, 4)}>
        <div className="w-full max-w-[230px]">
          <Toggle label="dark mode" description="follows your system" defaultChecked />
        </div>
      </Part>

      <Part name="segmented control" slug="segmented-control" style={at(4, 6, 3, 4)}>
        <SegmentedControl
          size="sm"
          defaultValue="yearly"
          options={[
            { value: "monthly", label: "monthly" },
            { value: "yearly", label: "yearly" },
          ]}
        />
      </Part>

      <Part name="meter" slug="meter" style={at(9, 13, 3, 4)}>
        <Meter label="disk used" value={72} low={60} high={85} optimum={20} size="lg" format={(v) => `${v}%`} />
      </Part>

      <Name name="date picker" slug="date-picker" style={at(9, 11, 4, 5)} />
      <Name name="button" slug="button" style={at(1, 3, 4, 5)} />
      <Name name="kanban" slug="kanban" style={at(3, 5, 4, 5)} />

      <Part name="hold button" slug="confirm-dialog" style={at(5, 9, 4, 5)}>
        <HoldButton tone="danger" size="lg" onConfirm={() => toast({ title: "branch deleted", description: "well, not really.", variant: "success" })}>
          hold to delete branch
        </HoldButton>
      </Part>

      <Name name="modal" slug="modal" style={at(11, 13, 4, 5)} />
      <Name name="slider" slug="slider" style={at(1, 3, 5, 6)} />
      <Name name="combobox" slug="combobox" style={at(3, 5, 5, 6)} />
      <Name name="tree view" slug="tree-view" style={at(5, 7, 5, 6)} />
      <Name name="otp input" slug="otp-input" style={at(7, 9, 5, 6)} />
      <Name name="file upload" slug="file-upload" style={at(9, 11, 5, 6)} />

      <Link
        href="/docs/components"
        className={[
          "flex min-h-[96px] items-center justify-center bg-ink px-3 text-[clamp(17px,1.6vw,22px)] font-medium tracking-[-0.03em] text-ink-inverse transition-opacity hover:opacity-90",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink lg:min-h-0",
          placed,
        ].join(" ")}
        style={at(11, 13, 5, 6)}
      >
        all {count} →
      </Link>
    </div>
  );
}
