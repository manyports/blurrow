"use client";

import { useEffect, useRef, useState } from "react";
import { playClick } from "./click";
import { kitHues } from "@/lib/hues";
import { Callout, noise, Pin, Solid, useStill, World } from "./iso";
import { arrow } from "./sketch";

/* ── The key ────────────────────────────────────────────────────────
   One key on the floor, the size of a doorstep, with the command over
   it. Press it and it goes down, the command is on your clipboard, and
   the four things init puts in your project come up out of the floor
   around it, each on a wire from the key. Press it again and it all
   comes up again.

   Built the light way, as the footer is: drawn near the size it shows
   at, with everything flat in one svg.                            */

const U = 24;
const W = 36;
const SIZE = W * U;
const KEY = { x: 13, y: 14, w: 9, d: 6 };
const KH = 46; // the key's height; heights are screen px, the world's scale is flat
const KLOW = 12;

/* what init does, as the parts it leaves behind: what each one is is
   written on it, and the label beside it says what init did       */
const parts: { name: string; face: React.ReactNode; x: number; y: number; w: number; d: number; h: number; side?: "left" | "right" }[] = [
  { name: "installs the package", face: <span className="font-mono text-[12px]">@blurrow/ui</span>, x: 5, y: 8, w: 5, d: 4, h: 58, side: "left" },
  { name: "adds the styles", face: <span className="font-mono text-[12px]">styles.css</span>, x: 31, y: 10, w: 5, d: 3, h: 40 },
  { name: "adds the font", face: <span className="font-sans text-[30px] font-medium tracking-[-0.04em]">Aa</span>, x: 5, y: 25, w: 3, d: 4, h: 34, side: "left" },
  { name: "sets up toasts", face: <span className="font-mono text-[12px]">&lt;Toaster /&gt;</span>, x: 21, y: 23, w: 5, d: 3, h: 48 },
];

const kc = { x: (KEY.x + KEY.w / 2) * U, y: (KEY.y + KEY.d / 2) * U };
const wires = parts.map((p) => {
  const c = { x: (p.x + p.w / 2) * U, y: (p.y + p.d / 2) * U };
  return `M${kc.x},${kc.y}H${c.x}V${c.y}`;
});

/* a scatter of pastel tiles, as on every floor on the page: all eight
   categories, since the floor is the whole kit. The parts themselves
   aren't categories, so they're the kit's own white material.     */
const hues = kitHues;
const scatter: { x: number; y: number; fill: string }[] = [];
for (let y = 0; y < W; y++)
  for (let x = 0; x < W; x++)
    if (noise(Math.floor(x / 3) + 31, y + 17) < 0.07) scatter.push({ x, y, fill: `var(--iso-${hues[Math.floor(noise(y + 5, x) * hues.length)]})` });

function Floor({ run }: { run: number }) {
  return (
    <svg aria-hidden width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} className="absolute inset-0 block">
      <defs>
        <pattern id="install-tiles" width={U} height={U} patternUnits="userSpaceOnUse">
          <path d={`M${U},0H0V${U}`} fill="none" style={{ stroke: "var(--iso-line)" }} strokeWidth={1} />
        </pattern>
      </defs>
      <rect width={SIZE} height={SIZE} style={{ fill: "var(--iso-floor)" }} />
      {scatter.map((t) => (
        <rect key={`${t.x},${t.y}`} x={t.x * U} y={t.y * U} width={U} height={U} style={{ fill: t.fill }} />
      ))}
      {/* each part's place, marked out before it arrives */}
      {parts.map((p) => (
        <rect key={p.name} x={p.x * U} y={p.y * U} width={p.w * U} height={p.d * U} rx={2} style={{ fill: "color-mix(in srgb, var(--ink) 4%, var(--iso-floor))", stroke: "var(--ink-faint)" }} strokeDasharray="5 5" strokeWidth={1.5} />
      ))}
      <rect width={SIZE} height={SIZE} fill="url(#install-tiles)" />
      {/* the wires: dotted while they wait, drawn in when the key goes down */}
      {wires.map((d, i) => (
        <path key={`w${i}`} d={d} fill="none" style={{ stroke: "var(--ink-ghost)" }} strokeWidth={2} strokeDasharray="2 7" strokeLinecap="round" />
      ))}
      {run > 0 &&
        wires.map((d, i) => (
          <path
            key={`${run}-${i}`}
            d={d}
            pathLength={1}
            fill="none"
            style={{ stroke: "var(--ink)", strokeDasharray: 1, ["--wire-len" as string]: 1, animation: `wire-in 520ms var(--ease-out-soft) ${120 + i * 160}ms both` }}
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}
    </svg>
  );
}

export function InstallKey({ command }: { command: string }) {
  const still = useStill();
  const [run, setRun] = useState(0); // how many times it's been pressed
  const [down, setDown] = useState(false);
  const [hover, setHover] = useState(false);
  const [copied, setCopied] = useState(false);
  const [up, setUp] = useState(false); // the parts are standing
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (fn: () => void, ms: number) => timers.current.push(setTimeout(fn, ms));

  const press = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    playClick({ pitch: 0.75, volume: 0.16 });
    navigator.clipboard?.writeText(command).then(
      () => {
        setCopied(true);
        later(() => setCopied(false), 2400);
      },
      () => {},
    );
    setDown(true);
    setUp(false);
    setRun((n) => n + 1);
    later(() => setDown(false), 170);
    later(() => setUp(true), still ? 0 : 90);
  };

  const kh = down ? KLOW : hover ? KH - 6 : KH;
  const pressed = run > 0;

  return (
    <div
      className="relative h-[420px] w-full overflow-hidden [--iso-lift:10px] [--iso-scale:0.4] [--iso-shift:6px] sm:h-[520px] sm:[--iso-scale:0.74] lg:h-[620px] lg:[--iso-lift:30px] lg:[--iso-scale:0.92] lg:[--iso-shift:205px] xl:[--iso-scale:1.02] xl:[--iso-shift:190px]"
      style={{ contentVisibility: "auto", containIntrinsicSize: "auto 620px" }}
    >
      <World size={SIZE}>
        <Floor run={run} />
        {parts.map((p, i) => (
          <Solid
            key={p.name}
            x={p.x * U}
            y={p.y * U}
            w={p.w * U}
            d={p.d * U}
            h={up ? p.h : 0}
            topBg={up ? "var(--panel-face)" : "color-mix(in srgb, var(--ink) 4%, var(--iso-floor))"}
            top={
              <span className="flex h-full items-center justify-center text-ink transition-opacity duration-500" style={{ opacity: up ? 1 : 0.45 }}>
                {p.face}
              </span>
            }
            shadow={{ dx: p.h * 0.4, dy: p.h * 0.4, opacity: up ? 0.9 : 0, blur: 8 }}
            rise={still ? "0ms" : up ? `640ms var(--ease-spring) ${420 + i * 160}ms` : "160ms var(--ease-in-soft)"}
          />
        ))}
        <Solid
          x={KEY.x * U}
          y={KEY.y * U}
          w={KEY.w * U}
          d={KEY.d * U}
          h={kh}
          topBg="var(--ink)"
          topShadow="inset 0 0 0 1px rgba(255,255,255,0.08)"
          material="var(--ink)"
          shade={["rgba(0, 0, 0, 0.28)", "rgba(0, 0, 0, 0.5)"]}
          shadow={{ dx: kh * 0.45, dy: kh * 0.45, opacity: 1, blur: 14 }}
          rise={down ? "90ms var(--ease-in-soft)" : "520ms var(--ease-spring)"}
          className="cursor-pointer"
          on={{ onPointerEnter: () => setHover(true), onPointerLeave: () => setHover(false), onClick: press }}
          top={
            <span className="flex h-full select-none items-center justify-center gap-3 font-mono text-[30px] font-medium tracking-[-0.02em]" style={{ color: "var(--ink-inverse)" }}>
              init <span className="text-[26px] opacity-60">⏎</span>
            </span>
          }
        />
      </World>

      {/* the command over the key, which is also the key for keyboards */}
      <Pin at={[(KEY.x + KEY.w) * U, KEY.y * U, KH]} size={SIZE} className="z-20">
        <button
          type="button"
          onClick={press}
          onPointerEnter={() => setHover(true)}
          onPointerLeave={() => setHover(false)}
          aria-label={copied ? "copied" : `copy ${command}`}
          className="absolute bottom-[34px] left-0 flex -translate-x-1/2 cursor-pointer items-center gap-3 whitespace-nowrap rounded-12 py-2 pl-3.5 pr-2 font-mono text-[13px] text-ink outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink sm:text-[13.5px]"
          style={{ background: "var(--panel-face)", boxShadow: "var(--tile-shadow)" }}
        >
          <span className="text-ink-faint">$</span>
          {command}
          <span aria-live="polite" className="rounded-8 px-2 py-0.5 font-sans text-[12px] font-medium" style={copied ? { background: "var(--ink)", color: "var(--ink-inverse)" } : { background: "var(--field)", boxShadow: "var(--field-shadow)" }}>
            {copied ? "copied ✓" : "press"}
          </span>
          <span aria-hidden className="absolute -bottom-[34px] left-1/2 h-[34px] w-px bg-ink/40" />
        </button>
      </Pin>

      {/* a note in pencil, for the first time */}
      <Pin at={[KEY.x * U, (KEY.y + KEY.d) * U, 0]} size={SIZE} className="pointer-events-none z-10 hidden sm:block">
        <div className="absolute left-[-150px] top-[34px] transition-opacity duration-500" style={{ opacity: pressed ? 0 : 1 }}>
          <svg width="90" height="60" viewBox="0 0 90 60" className="absolute left-[96px] top-[-50px] overflow-visible" aria-hidden>
            <path d={arrow(8, 52, 70, 8, -14, 5, 7)} fill="none" style={{ stroke: "var(--ink-label)" }} strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="block w-[140px] text-[22px] leading-[1.05] text-ink-label" style={{ fontFamily: "var(--font-hand), cursive" }}>
            go on, press it
          </span>
        </div>
      </Pin>

      {parts.map((p) => (
        <Callout key={p.name} size={SIZE} at={[(p.x + (p.side === "left" ? 0 : p.w)) * U, (p.y + p.d / 2) * U, p.h]} name={p.name} side={p.side} show={up} />
      ))}
    </div>
  );
}
