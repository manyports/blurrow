"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Avatar, AvatarGroup } from "@/components/ui/Avatar";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { ButtonGroup } from "@/components/ui/ButtonGroup";
import { Input } from "@/components/ui/Input";
import { Kbd } from "@/components/ui/Kbd";
import { Meter } from "@/components/ui/Meter";
import { Progress } from "@/components/ui/Progress";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Sparkline } from "@/components/ui/Sparkline";
import { Spinner } from "@/components/ui/Spinner";
import { Stat } from "@/components/ui/Stat";
import { Toggle } from "@/components/ui/Toggle";
import { C, noise, Solid, Tiles, useStill, World, type Hue } from "./iso";
import { categoryHue, kitHues } from "@/lib/hues";
import { useInView } from "./useInView";

/* ── The hero scene ─────────────────────────────────────────────────
   An isometric floor of tiles with the kit's parts standing on it as
   solid blocks, each one carrying the live component on its top face.
   A small panel in the corner steps through the kit by category: the
   blocks sink flat, slide to their new places and rise again on the
   kit's spring, and the floor under them takes the category's colour.
   Colour lives on the floor only; the parts keep the kit's materials. */

const N = 30; // tiles per side: enough floor to fill the frame when tilted
const SINK = 260; // ms for the blocks to settle flat before they move
const DWELL = 5200; // ms each state stays before the scene moves on

interface Block {
  /** floor position and footprint, in tiles */
  x: number;
  y: number;
  w: number;
  d: number;
  /** how far it stands off the floor, in px */
  h: number;
  name: string;
  part: React.ReactNode;
}

interface State {
  key: string;
  hue: Hue;
  line: string;
  icon: React.ReactNode;
  blocks: Block[];
}

/* Small marks for the keys in the corner panel, one per category */
const glyph = { width: 16, height: 16, viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: 1.4, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
const icons = {
  forms: (
    <svg {...glyph}>
      <rect x="1.5" y="4.5" width="13" height="7" rx="2" />
      <path d="M4.5 6.5v3" />
    </svg>
  ),
  actions: (
    <svg {...glyph}>
      <rect x="2" y="3.5" width="12" height="9" rx="2.5" />
      <rect x="4" y="5.5" width="8" height="4" rx="1.2" />
    </svg>
  ),
  feedback: (
    <svg {...glyph}>
      <rect x="1.5" y="6" width="13" height="4" rx="2" />
      <path d="M3.5 8h5" strokeWidth="2.2" />
    </svg>
  ),
  data: (
    <svg {...glyph}>
      <path d="M1.5 12.5l3.5-4 3 2.5 5.5-7" />
    </svg>
  ),
};

const line = (d: string) => (
  <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden>
    <path strokeLinecap="round" strokeLinejoin="round" d={d} />
  </svg>
);

/* The same four blocks every time, so they can travel between states */
function useStates(): State[] {
  return [
    {
      key: "forms",
      hue: categoryHue["forms"],
      line: "fields you type into, switches you flip, choices you tap.",
      icon: icons.forms,
      blocks: [
        { x: 9, y: 12, w: 5, d: 2, h: 64, name: "input", part: <Input aria-label="email" defaultValue="ada@example.com" fullWidth /> },
        { x: 15, y: 10, w: 4, d: 2, h: 36, name: "toggle", part: <Toggle label="dark mode" defaultChecked /> },
        { x: 12, y: 16, w: 4, d: 2, h: 48, name: "checkbox", part: <Checkbox label="remember me" defaultChecked /> },
        {
          x: 17,
          y: 14,
          w: 4,
          d: 2,
          h: 88,
          name: "segmented control",
          part: (
            <SegmentedControl
              size="sm"
              defaultValue="yearly"
              options={[
                { value: "monthly", label: "monthly" },
                { value: "yearly", label: "yearly" },
              ]}
            />
          ),
        },
      ],
    },
    {
      key: "actions",
      hue: categoryHue["actions"],
      line: "keys with a face that sinks flush when you press it.",
      icon: icons.actions,
      blocks: [
        { x: 10, y: 11, w: 4, d: 2, h: 40, name: "button · secondary", part: <Button variant="secondary">cancel</Button> },
        { x: 15, y: 11, w: 4, d: 3, h: 96, name: "button · primary", part: <Button size="lg">deploy</Button> },
        {
          x: 11,
          y: 15,
          w: 3,
          d: 2,
          h: 30,
          name: "button group",
          part: (
            <ButtonGroup
              label="text alignment"
              items={[
                { label: "align left", content: line("M4 6h16M4 12h10M4 18h14") },
                { label: "align center", content: line("M4 6h16M7 12h10M5 18h14") },
                { label: "align right", content: line("M4 6h16M10 12h10M6 18h14") },
              ]}
            />
          ),
        },
        { x: 16, y: 16, w: 4, d: 2, h: 56, name: "button · outline", part: <Button variant="outline">share</Button> },
      ],
    },
    {
      key: "feedback",
      hue: categoryHue["feedback"],
      line: "progress, meters and spinners that say where things stand.",
      icon: icons.feedback,
      blocks: [
        { x: 9, y: 11, w: 5, d: 2, h: 52, name: "progress", part: <Progress value={64} label="uploading" showValue className="w-full" /> },
        { x: 15, y: 10, w: 5, d: 2, h: 80, name: "meter", part: <Meter label="disk used" value={72} low={60} high={85} optimum={20} format={(v) => `${v}%`} className="w-full" /> },
        { x: 11, y: 15, w: 2, d: 2, h: 36, name: "spinner", part: <Spinner size="lg" label="loading" /> },
        { x: 14, y: 14, w: 6, d: 3, h: 60, name: "alert", part: <Alert variant="success" title="deploy finished" description="it&apos;s live in every region." /> },
      ],
    },
    {
      key: "data display",
      hue: categoryHue["data display"],
      line: "numbers, trends, people and keys, set in plain type.",
      icon: icons.data,
      blocks: [
        {
          x: 9,
          y: 11,
          w: 5,
          d: 3,
          h: 84,
          name: "stat · sparkline",
          part: (
            <div className="flex w-full flex-col gap-2">
              <Stat value="24,891" label="monthly visitors" trend="↑ 12.4%" />
              <Sparkline data={[22, 28, 26, 35, 40, 38, 52, 48, 60, 58, 72]} height={40} label="visitors, up 12.4% this month" />
            </div>
          ),
        },
        {
          x: 15,
          y: 10,
          w: 4,
          d: 2,
          h: 40,
          name: "avatar",
          part: (
            <AvatarGroup max={4}>
              {["mira okafor", "theo lindqvist", "ines duarte", "sam reyes", "kai moreau"].map((n) => (
                <Avatar key={n} name={n} />
              ))}
            </AvatarGroup>
          ),
        },
        {
          x: 12,
          y: 16,
          w: 3,
          d: 2,
          h: 32,
          name: "kbd",
          part: (
            <span className="flex gap-1">
              <Kbd>⌘</Kbd>
              <Kbd>K</Kbd>
            </span>
          ),
        },
        {
          x: 17,
          y: 14,
          w: 3,
          d: 2,
          h: 60,
          name: "badge",
          part: (
            <span className="flex gap-1.5">
              <Badge>live</Badge>
              <Badge variant="muted">draft</Badge>
            </span>
          ),
        },
      ],
    },
  ];
}

const scatter = kitHues;

/* What colour each tile is while a state is showing: the category's
   colour under and around its blocks, a darker step right beneath
   them, and loose runs of pastel elsewhere, like offcuts on a mat.  */
function floorFor(state: State) {
  const cells: { bg: string; delay: number }[] = [];
  const cx = state.blocks.reduce((s, b) => s + b.x + b.w / 2, 0) / state.blocks.length;
  const cy = state.blocks.reduce((s, b) => s + b.y + b.d / 2, 0) / state.blocks.length;
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      let bg = "var(--iso-floor)";
      const run = noise(Math.floor(x / 3), y);
      if (run < 0.14) bg = `var(--iso-${scatter[Math.floor(noise(y, Math.floor(x / 3)) * scatter.length)]})`;
      for (const b of state.blocks) {
        const under = x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.d;
        const near = x >= b.x - 1 && x < b.x + b.w + 1 && y >= b.y - 1 && y < b.y + b.d + 1;
        if (under) bg = `var(--iso-${state.hue}-2)`;
        else if (near && !bg.includes(`${state.hue}-2`)) bg = `var(--iso-${state.hue})`;
      }
      cells.push({ bg, delay: Math.round(Math.hypot(x + 0.5 - cx, y + 0.5 - cy) * 22) });
    }
  }
  return cells;
}

/* One part as a solid, carrying the live component on its top */
function Part({ block, up, index }: { block: Block; up: boolean; index: number }) {
  const h = up ? block.h : 0;
  return (
    <Solid
      x={block.x * C}
      y={block.y * C}
      w={block.w * C}
      d={block.d * C}
      h={h}
      rise={up ? `520ms var(--ease-spring) ${140 + index * 70}ms` : `${SINK}ms var(--ease-in-soft) 0ms`}
      shadow={{ dx: h * 0.45, dy: h * 0.45, opacity: up ? 1 : 0 }}
      top={
        <div className="absolute inset-0 flex items-center justify-center px-5 pb-6 pt-4">
          <div data-variant="astana" className="flex w-full justify-center" style={{ opacity: up ? 1 : 0, transition: `opacity ${up ? "300ms ease-out 260ms" : "140ms ease-in"}` }}>
            {block.part}
          </div>
          <span className="absolute bottom-2 left-3 text-[10.5px] font-medium tracking-[0.06em] text-ink-faint" style={{ textShadow: "var(--emboss-soft)", opacity: up ? 1 : 0, transition: "opacity 200ms" }}>
            {block.name}
          </span>
        </div>
      }
    />
  );
}

export function IsoScene({ counts }: { counts: Record<string, number> }) {
  const states = useStates();
  const [active, setActive] = useState(0); // the key that's down
  const [shown, setShown] = useState(0); // what the blocks are showing
  const [up, setUp] = useState(true);
  const [held, setHeld] = useState(false); // someone took over; stop moving on
  const [ref, inView] = useInView<HTMLDivElement>(0.35);
  const still = useStill();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const go = (i: number) => {
    setActive(i);
    if (timer.current) clearTimeout(timer.current);
    if (i === shown) {
      setUp(true);
      return;
    }
    setUp(false);
    timer.current = setTimeout(() => {
      setShown(i);
      setUp(true);
    }, still ? 0 : SINK);
  };

  // While it's on screen and nobody has taken over, move on by itself
  const playing = inView && !held && !still;
  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => go((active + 1) % states.length), DWELL);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, active]);

  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  const state = states[shown];
  const floor = useMemo(() => floorFor(states[shown]), [shown, states]);
  const current = states[active];
  const count = counts[current.key] ?? 0;

  return (
    <div
      ref={ref}
      onPointerDown={() => setHeld(true)}
      className="relative h-[560px] overflow-hidden rounded-20 [--iso-lift:-90px] [--iso-scale:0.42] [--iso-shift:8px] sm:h-[560px] sm:[--iso-lift:-40px] sm:[--iso-scale:0.74] sm:[--iso-shift:60px] lg:h-[640px] lg:[--iso-lift:0px] lg:[--iso-scale:0.84] lg:[--iso-shift:190px] xl:[--iso-scale:1] xl:[--iso-shift:150px]"
      style={{ background: "var(--iso-floor)" }}
    >
      {/* The world: a square of floor, turned 45° and tipped back 60°, no perspective, so it reads as a drawing */}
      <World size={N * C}>
        <Tiles n={N} cells={floor} still={still} />
        {state.blocks.map((b, i) => (
          <Part key={i} block={b} up={up} index={i} />
        ))}
      </World>

      {/* The corner panel: a key per category, and a line about the one showing */}
      <div className="absolute bottom-3 left-3 right-3 z-10 sm:bottom-5 sm:left-5 sm:right-auto sm:w-[320px]">
        <div className="rounded-16 p-1.5" style={{ background: "var(--card-bezel)", boxShadow: "var(--card-shadow)" }}>
          <div className="rounded-11 p-4" style={{ background: "var(--panel-face)", boxShadow: "var(--card-face-shadow)" }}>
            <div role="tablist" aria-label="part categories" className="flex gap-1.5">
              {states.map((s, i) => (
                <button
                  key={s.key}
                  type="button"
                  role="tab"
                  aria-selected={i === active}
                  aria-label={s.key}
                  onClick={() => {
                    setHeld(true);
                    go(i);
                  }}
                  className="relative grid h-9 w-9 pointer-coarse:h-11 pointer-coarse:w-11 cursor-pointer place-items-center overflow-hidden rounded-9 outline-none transition-[box-shadow,color] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                  style={{
                    background: i === active ? `var(--iso-${s.hue}-2)` : "var(--face)",
                    boxShadow: i === active ? "var(--face-pressed)" : "var(--tile-shadow)",
                    color: i === active ? "var(--ink)" : "var(--ink-label)",
                  }}
                >
                  {s.icon}
                  {/* how long until it moves on */}
                  {i === active && playing && (
                    <span
                      key={`${active}`}
                      aria-hidden
                      className="absolute inset-x-1.5 bottom-1 h-[2px] origin-left rounded-full bg-ink/40"
                      style={{ animation: `iso-timer ${DWELL}ms linear both` }}
                    />
                  )}
                </button>
              ))}
            </div>
            <div className="mt-4 flex items-baseline justify-between gap-3">
              <p className="text-[15px] font-medium tracking-[-0.01em] text-ink">{current.key}</p>
              <span className="text-[12.5px] tabular-nums text-ink-faint">{count} parts</span>
            </div>
            <p className="mt-1 text-[13.5px] leading-[1.5] text-ink-muted text-pretty">{current.line}</p>
            <Link href="/docs/components" className="link-slide mt-3 hidden text-[13.5px] font-medium text-ink sm:inline-block">
              browse all of them →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
