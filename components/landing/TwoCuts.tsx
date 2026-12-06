"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Toggle } from "@/components/ui/Toggle";
import { useStill } from "./iso";
import { useInView } from "./useInView";

/* ── Two cuts, two lamps ────────────────────────────────────────────
   A drawing you can work. One card on the drafting table and a loupe
   on one of its corners with the radius drawn in. Flip the cut and
   every corner eases from one to the other, the one in the loupe too;
   flip the lamp and the table fades from light to dark. Left alone, it
   steps through all four by itself.

   The table is there twice, once in each light, and the dark one fades
   over the light one. The two share their state, and whichever is out
   of sight is inert.                                              */

type Cut = "astana" | "tokyo";
type Lamp = "light" | "dark";

const tour: [Cut, Lamp][] = [
  ["astana", "light"],
  ["tokyo", "light"],
  ["tokyo", "dark"],
  ["astana", "dark"],
];
const DWELL = 3400;
const ZOOM = 4;

interface Form {
  plan: string;
  email: string;
  receipts: boolean;
}

function Specimen({ form, set }: { form: Form; set: (f: Partial<Form>) => void }) {
  return (
    <div className="w-full max-w-[360px] rounded-20 p-1.5" style={{ background: "var(--card-bezel)", boxShadow: "var(--card-shadow)" }}>
      <div className="rounded-15 p-5" style={{ background: "var(--card)", boxShadow: "var(--card-face-shadow)" }}>
        <div className="flex items-center justify-between gap-3">
          <p className="text-[15px] font-medium tracking-[-0.01em] text-ink">team plan</p>
          <SegmentedControl
            size="sm"
            value={form.plan}
            onChange={(plan) => set({ plan })}
            options={[
              { value: "monthly", label: "monthly" },
              { value: "yearly", label: "yearly" },
            ]}
          />
        </div>
        <div className="mt-4">
          <Input aria-label="billing email" value={form.email} onChange={(e) => set({ email: e.target.value })} fullWidth />
        </div>
        <div className="mt-4">
          <Toggle label="email me receipts" checked={form.receipts} onChange={(receipts) => set({ receipts })} />
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="secondary" size="sm">
            cancel
          </Button>
          <Button size="sm">upgrade</Button>
        </div>
      </div>
    </div>
  );
}

/* The card's top-right corner, four times over, drawn the way you'd
   draw it to explain it: the plate, the face inside it, and the circle
   the corner is cut from. All of it reads the cut, so it eases with it. */
function Loupe({ r }: { r: number }) {
  const R = `calc(${ZOOM} * min(20px, calc(20px * var(--corner-scale) + var(--corner-base))))`;
  const R2 = `calc(${ZOOM} * min(15px, calc(15px * var(--corner-scale) + var(--corner-base))))`;
  const X = 150; // where the corner sits in the loupe
  const Y = 70;
  return (
    <div className="relative h-[220px] w-[220px] shrink-0">
      <div className="absolute inset-0 overflow-hidden rounded-full" style={{ background: "var(--page)", boxShadow: "0 0 0 1px var(--iso-line), 0 0 0 6px var(--page), 0 0 0 7px var(--iso-line), var(--card-shadow)" }}>
        {/* the tile lines, at the loupe's own scale */}
        <div aria-hidden className="absolute inset-0" style={{ background: `linear-gradient(var(--iso-line) 1px, transparent 1px) ${X}px ${Y}px / 32px 32px, linear-gradient(90deg, var(--iso-line) 1px, transparent 1px) ${X}px ${Y}px / 32px 32px` }} />
        {/* the plate */}
        <div className="absolute" style={{ left: X - 600, top: Y, width: 600, height: 600, background: "var(--card-bezel)", borderTopRightRadius: R, boxShadow: "0 0 0 1.5px var(--ink-label)" }}>
          {/* the face, set in by the bezel */}
          <div className="absolute" style={{ right: 6 * ZOOM, top: 6 * ZOOM, width: 600, height: 600, background: "var(--card)", borderTopRightRadius: R2, boxShadow: "var(--card-face-shadow), 0 0 0 1px var(--iso-side-2)" }} />
        </div>
        {/* the circle the corner is cut from, its centre, and its radius */}
        <div aria-hidden className="absolute rounded-full border border-dashed" style={{ left: `calc(${X}px - 2 * ${R})`, top: Y, width: `calc(2 * ${R})`, height: `calc(2 * ${R})`, borderColor: "var(--ink-faint)" }} />
        <div aria-hidden className="absolute" style={{ left: `calc(${X}px - ${R})`, top: `calc(${Y}px + ${R})` }}>
          <span className="absolute -left-[3px] -top-[3px] h-[6px] w-[6px] rounded-full bg-ink" />
          <span className="absolute left-0 top-0 h-px origin-left bg-ink" style={{ width: R, rotate: "-45deg" }} />
        </div>
        {/* the edges, carried on past the corner */}
        <div aria-hidden className="absolute h-px" style={{ left: X - 8, top: Y, width: 70, background: "repeating-linear-gradient(90deg, var(--ink-faint) 0 3px, transparent 3px 6px)" }} />
        <div aria-hidden className="absolute w-px" style={{ left: X, top: Y - 62, height: 70, background: "repeating-linear-gradient(var(--ink-faint) 0 3px, transparent 3px 6px)" }} />
      </div>
      {/* the reading */}
      <div className="absolute -bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-8 px-2.5 py-1 font-mono text-[12px] text-ink" style={{ background: "var(--panel-face)", boxShadow: "var(--tile-shadow)" }}>
        <span className="text-ink-faint">r</span>
        <span className="tabular-nums">{r}px</span>
        <span className="text-ink-faint">× {ZOOM}</span>
      </div>
    </div>
  );
}

function Table({ cut, form, set, tray }: { cut: Cut; form: Form; set: (f: Partial<Form>) => void; tray: React.ReactNode }) {
  return (
    <>
      <div
        aria-hidden
        className="absolute inset-0"
        style={{ background: "linear-gradient(var(--iso-line) 1px, transparent 1px) 0 0 / 32px 32px, linear-gradient(90deg, var(--iso-line) 1px, transparent 1px) 0 0 / 32px 32px, var(--page)" }}
      />
      <div className="relative flex h-full items-center justify-center px-4 pt-6 pb-48 sm:px-5 sm:pt-10 sm:pb-28">
        <div className="relative flex w-full items-start justify-center gap-24">
          <Specimen form={form} set={set} />
          {/* the loupe, with a leader from the corner it's looking at */}
          <div className="relative mt-10 hidden lg:block">
            <svg aria-hidden className="absolute -left-[104px] -top-[44px] overflow-visible" width="110" height="160">
              <circle cx="8" cy="8" r="7" fill="none" style={{ stroke: "var(--ink)" }} strokeWidth="1" />
              <path d="M14,12 L104,154" fill="none" style={{ stroke: "var(--ink)" }} strokeWidth="1" />
            </svg>
            <Loupe r={cut === "astana" ? 20 : 6} />
          </div>
        </div>
      </div>
      {/* the switches, docked on the table, in the room's own light */}
      <div className="absolute inset-x-3 bottom-3 sm:inset-x-4 sm:bottom-4">{tray}</div>
    </>
  );
}

export function TwoCuts() {
  const [step, setStep] = useState(0);
  const [held, setHeld] = useState(false);
  const [chosen, setChosen] = useState<[Cut, Lamp]>(tour[0]);
  const [form, setForm] = useState<Form>({ plan: "yearly", email: "ada@example.com", receipts: true });
  const [ref, inView] = useInView<HTMLDivElement>(0.4);
  const still = useStill();
  const playing = inView && !held && !still;

  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => setStep((s) => (s + 1) % tour.length), DWELL);
    return () => clearTimeout(t);
  }, [playing, step]);

  // while it plays it follows the tour; once someone flips a switch, their choice
  const [cut, lamp] = held ? chosen : tour[step];
  const take = (next: [Cut, Lamp]) => {
    setHeld(true);
    setChosen(next);
  };
  const set = (f: Partial<Form>) => setForm((o) => ({ ...o, ...f }));

  const tray = (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-14 p-2.5 sm:pl-4" style={{ background: "var(--panel-face)", boxShadow: "var(--tile-shadow)" }}>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <label className="flex items-center gap-2.5 text-[13.5px] font-medium text-ink">
          cut
          <SegmentedControl size="sm" options={(["astana", "tokyo"] as const).map((v) => ({ value: v, label: v }))} value={cut} onChange={(v) => take([v as Cut, lamp])} />
        </label>
        <label className="flex items-center gap-2.5 text-[13.5px] font-medium text-ink">
          lamp
          <SegmentedControl size="sm" options={(["light", "dark"] as const).map((v) => ({ value: v, label: v }))} value={lamp} onChange={(v) => take([cut, v as Lamp])} />
        </label>
      </div>
      <code className="w-full break-words rounded-10 px-3 py-2 font-mono text-[12px] leading-[1.5] text-ink sm:w-auto sm:overflow-x-auto sm:whitespace-nowrap sm:text-[12.5px]" style={{ background: "var(--field)", boxShadow: "var(--field-shadow)" }}>
        &lt;html <span className="text-ink-muted">data-variant=</span>&quot;{cut}&quot; <span className="text-ink-muted">data-theme=</span>&quot;{lamp}&quot;&gt;
      </code>
    </div>
  );

  return (
    <div ref={ref} className="flex flex-col gap-5">
      {/* The table: one card, twice, under each lamp */}
      <div
        data-variant={cut}
        className="p-1.5"
        style={{
          borderRadius: "min(24px, calc(24px * var(--corner-scale) + var(--corner-base)))",
          background: "var(--card-bezel)",
          boxShadow: "var(--card-shadow)",
          transition: still ? undefined : "--corner-scale 700ms var(--ease-out-soft), --corner-base 700ms var(--ease-out-soft)",
        }}
      >
      <div
        onPointerDown={() => take([cut, lamp])}
        className="relative h-[600px] overflow-hidden sm:h-[540px]"
        style={{
          borderRadius: "min(19px, calc(19px * var(--corner-scale) + var(--corner-base)))",
          boxShadow: "inset 0 0 0 1px var(--iso-line)",
        }}
      >
        <div data-theme="light" inert={lamp !== "light"} className="absolute inset-0 isolate text-ink" style={{ color: "var(--ink)" }}>
          <Table cut={cut} form={form} set={set} tray={tray} />
        </div>
        <div
          data-theme="dark"
          inert={lamp !== "dark"}
          className="absolute inset-0 isolate"
          style={{
            color: "var(--ink)",
            opacity: lamp === "dark" ? 1 : 0,
            pointerEvents: lamp === "dark" ? undefined : "none",
            transition: still ? undefined : "opacity 520ms var(--ease-out-soft)",
          }}
        >
          <Table cut={cut} form={form} set={set} tray={tray} />
        </div>

      </div>
      </div>

    </div>
  );
}
