"use client";

import { Fragment, useEffect, useMemo, useState } from "react";
import { Lamp } from "./Lamp";
import { playClick } from "./click";
import { C, Callout, noise, Riser, Solid, Tiles, useStill, World } from "./iso";
import { categoryHue, kitHues } from "@/lib/hues";
import { useInView } from "./useInView";

/* ── How it's made ──────────────────────────────────────────────────
   One key from the kit, standing on the same floor as the hero, taken
   through what makes it: it presses into its bezel, comes apart into
   its three layers, turns under the one lamp, and finally stands beside
   a field cut into the floor. Depth is the whole story, so it's told
   in a drawing that has depth, not in flat diagrams.              */

const N = 14;
const SIZE = N * C; // 896
const DWELL = 7000; // ms each step stays before moving on

/* the key: a bezel, a face set into it, and the word on the face */
const BW = 288;
const BD = 128;
const BH = 16;
const INSET = 10;
const FH = 14;
const LIFT_FACE = 100; // how far the face floats in the exploded view
const LIFT_INK = 200; // and the word above it

/* the raised floor in the last step, with a field cut into it */
const PZ = 32;
const plinth = [
  { x: 160, y: 320, w: 576, d: 64 }, // behind the field: its front is the field's far wall
  { x: 160, y: 384, w: 48, d: 128 }, // left of it
  { x: 432, y: 384, w: 304, d: 128 }, // right of it, under the key: its left side is the field's other wall
  { x: 160, y: 512, w: 576, d: 64 }, // in front
];
const HOLE = { x: 208, y: 384, w: 224, d: 128 };
const TYPED = "ada@example.com";

interface Note {
  name: string;
  note: string;
  code?: boolean;
}

const steps: { title: string; body: string; notes: Note[] }[] = [
  {
    title: "a face, set in a bezel.",
    body: "the bezel never moves. the face lifts a pixel when you hover and sinks flush when you press, so a click feels like it went somewhere.",
    notes: [
      { name: "face", note: "lifts on hover, sinks on press" },
      { name: "bezel", note: "holds still, always" },
    ],
  },
  {
    title: "three layers. nothing else.",
    body: "a bezel, a face and a word. no images and no canvas, just gradients and shadows from one set of tokens, which is why every key in the kit matches every other.",
    notes: [
      { name: "word", note: "set in the face, embossed" },
      { name: "face", note: "--face-dark", code: true },
      { name: "bezel", note: "--bezel-dark", code: true },
    ],
  },
  {
    title: "one lamp, right overhead.",
    body: "highlights sit on the edges facing the light and shadows fall away from it, as if one lamp hangs over your screen. here it swings so you can watch them follow. in the kit it never moves.",
    notes: [
      { name: "highlight", note: "on the side facing the lamp" },
      { name: "shadow", note: "falls away from it" },
    ],
  },
  {
    title: "raised to press. sunken to fill.",
    body: "fields are cut into the surface and keys stand up from it, so you can tell which is which before you've read a word. every part in the kit is one or the other.",
    notes: [
      { name: "field", note: "--field", code: true },
      { name: "key", note: "--face", code: true },
    ],
  },
];

/* The floor under each step: offcuts of pastel, and the key's own
   colour (it's an action, so peach) under and around it.          */
function floorFor(step: number) {
  // the part on the floor is a button, an action, until the last step swaps in a field, a form
  const hue = categoryHue[step === 3 ? "forms" : "actions"];
  const scatter = kitHues.filter((h) => h !== hue);
  const under = step === 3 ? { x0: 2, x1: 11, y0: 5, y1: 8 } : { x0: 4, x1: 9, y0: 6, y1: 8 };
  const cells: { bg: string; delay: number }[] = [];
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      let bg = "var(--iso-floor)";
      if (noise(Math.floor(x / 3) + 40, y + 9) < 0.12) bg = `var(--iso-${scatter[Math.floor(noise(y, x + 3) * scatter.length)]})`;
      const inside = x >= under.x0 && x <= under.x1 && y >= under.y0 && y <= under.y1;
      const near = x >= under.x0 - 1 && x <= under.x1 + 1 && y >= under.y0 - 1 && y <= under.y1 + 1;
      if (inside) bg = `var(--iso-${hue}-2)`;
      else if (near) bg = `var(--iso-${hue})`;
      cells.push({ bg, delay: Math.round(Math.hypot(x - 7, y - 7) * 26) });
    }
  }
  return cells;
}

export function HowItsMade() {
  const [step, setStep] = useState(0);
  const [held, setHeld] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [typed, setTyped] = useState("");
  const [ref, inView] = useInView<HTMLDivElement>(0.35);
  const still = useStill();
  const playing = inView && !held && !still;

  // Move on by itself while it's on screen and nobody has taken over
  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => setStep((s) => (s + 1) % steps.length), DWELL);
    return () => clearTimeout(t);
  }, [playing, step]);

  // 1: the key presses itself every so often
  useEffect(() => {
    if (step !== 0 || still || !inView) return;
    let up: ReturnType<typeof setTimeout>;
    const t = setInterval(() => {
      setPressed(true);
      up = setTimeout(() => setPressed(false), 200);
    }, 1500);
    return () => {
      clearInterval(t);
      clearTimeout(up);
      setPressed(false);
    };
  }, [step, still, inView]);

  // 3: the lamp swings, and the light follows it; drawn straight into css
  // variables, so a frame of light doesn't re-render the scene
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const set = (t: number) => {
      el.style.setProperty("--lamp", t.toFixed(3));
      el.style.setProperty("--lamp-sx", `${(t * 150 * Math.SQRT2).toFixed(1)}px`);
    };
    if (step !== 2) return set(0);
    if (still || !inView) return set(-0.7);
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      set(-Math.sin((now - start) / 1300));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [step, still, inView, ref]);

  // 4: an address types itself into the field, rests, and starts over
  useEffect(() => {
    if (step !== 3 || still) return;
    let i = 0;
    let t: ReturnType<typeof setTimeout>;
    const next = () => {
      i = i > TYPED.length + 18 ? 0 : i + 1;
      setTyped(TYPED.slice(0, Math.min(i, TYPED.length)));
      t = setTimeout(next, i === 0 ? 500 : 90);
    };
    t = setTimeout(next, 600);
    return () => clearTimeout(t);
  }, [step, still]);

  const floor = useMemo(() => floorFor(step), [step]);

  const apart = step === 1;
  const lamp = step === 2;
  const raised = step === 3;
  const bx = raised ? 440 : 304;
  const by = 384;
  const bz = raised ? PZ : 0;
  const faceH = pressed ? 5 : FH;
  const faceZ = bz + BH + (apart ? LIFT_FACE : 0);
  const inkZ = apart ? bz + BH + LIFT_INK : faceZ + faceH + 0.5;
  const rise = "620ms var(--ease-spring)";
  const press = pressed ? "90ms var(--ease-in-soft)" : "260ms var(--ease-spring)";
  // light on whichever side faces the lamp; --lamp runs -1 (left) … 1 (right)
  const lit = (sign: 1 | -1) => `rgba(255, 255, 255, clamp(0, calc(var(--lamp, 0) * ${0.24 * sign}), 0.24))`;

  const press1 = () => {
    if (step !== 0) return;
    setPressed(true);
    playClick();
    setTimeout(() => setPressed(false), 180);
  };

  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-10">
      {/* The steps, read in order; the one showing opens up */}
      <ol className="order-2 flex flex-col md:order-1 md:pt-2">
        {steps.map((s, i) => {
          const on = i === step;
          return (
            <li key={s.title} className="border-t py-4 first:border-t-0 lg:first:border-t" style={{ borderColor: "var(--divider)" }}>
              <button
                type="button"
                aria-expanded={on}
                onClick={() => {
                  setHeld(true);
                  setStep(i);
                }}
                className="group flex w-full cursor-pointer items-baseline gap-4 text-left outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
              >
                <span className="w-6 shrink-0 text-[12.5px] tabular-nums text-ink-faint">{String(i + 1).padStart(2, "0")}</span>
                <span className={["text-[19px] font-medium tracking-[-0.02em] transition-colors duration-200", on ? "text-ink" : "text-ink-faint group-hover:text-ink-body"].join(" ")}>
                  {s.title}
                </span>
              </button>
              <div className="grid transition-[grid-template-rows] duration-500" style={{ gridTemplateRows: on ? "1fr" : "0fr", transitionTimingFunction: "var(--ease-out-soft)" }}>
                <div className="overflow-hidden pl-10">
                  <p className="pt-3 text-[15px] leading-[1.6] text-ink-body text-pretty">{s.body}</p>
                  <dl className="mt-4 flex flex-col gap-1.5 pb-1">
                    {s.notes.map((n) => (
                      <div key={n.name} className="flex items-baseline gap-3 text-[13.5px]">
                        <dt className="w-[72px] shrink-0 font-medium text-ink">{n.name}</dt>
                        <dd className={n.code ? "font-mono text-[12.5px] text-ink-muted" : "text-ink-muted"}>{n.note}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>
              {/* how long until it moves on */}
              <div className="ml-10 mt-3 h-[2px] overflow-hidden rounded-full" style={{ background: on && playing ? "var(--divider)" : "transparent" }}>
                {on && playing && <span key={step} className="block h-full origin-left bg-ink/50" style={{ animation: `iso-timer ${DWELL}ms linear both` }} />}
              </div>
            </li>
          );
        })}
      </ol>

      {/* The drawing */}
      <div
        ref={ref}
        onPointerDown={() => {
          setHeld(true);
          press1();
        }}
        className="relative order-1 h-[360px] cursor-default overflow-hidden rounded-20 [--iso-lift:34px] [--iso-scale:0.58] [--iso-shift:0px] sm:h-[520px] sm:[--iso-lift:52px] sm:[--iso-scale:0.95] md:order-2 md:h-[500px] md:[--iso-lift:50px] md:[--iso-scale:0.74] lg:h-[620px] lg:[--iso-lift:60px] lg:[--iso-scale:1.2] xl:[--iso-scale:1.3]"
        style={{ background: "var(--iso-floor)" }}
        role="img"
        aria-label={`${steps[step].title} ${steps[step].body}`}
      >
        <World size={SIZE}>
          <Tiles n={N} cells={floor} still={still} />

          {/* the raised floor, with the field cut into it */}
          {plinth.map((p, i) => (
            <Solid
              key={i}
              {...p}
              h={raised ? PZ : 0}
              hidden={!raised}
              rise={raised ? `560ms var(--ease-spring) ${i * 60}ms` : "300ms var(--ease-in-soft)"}
              material="var(--iso-floor)"
              topBg={`linear-gradient(var(--iso-line) 1px, transparent 1px) ${-p.x % C}px ${-p.y % C}px / ${C}px ${C}px, linear-gradient(90deg, var(--iso-line) 1px, transparent 1px) ${-p.x % C}px ${-p.y % C}px / ${C}px ${C}px, var(--iso-floor)`}
              shade={["rgba(17, 17, 17, 0.05)", "rgba(17, 17, 17, 0.1)"]}
              shadow={{ dx: raised ? 14 : 0, dy: raised ? 14 : 0, opacity: raised ? 0.7 : 0 }}
            />
          ))}
          {/* the field: the floor of the cut, with an address typing into it */}
          <Solid
            {...HOLE}
            h={0}
            z={0.5}
            hidden={!raised}
            material={false}
            topBg="var(--field)"
            topShadow="var(--field-shadow)"
            top={
              <div className="absolute inset-0 flex items-center pl-12 pr-4 text-[20px] font-medium text-ink" style={{ opacity: raised ? 1 : 0, transition: "opacity 300ms ease 300ms" }}>
                {(still ? TYPED : typed) || <span className="text-ink-faint">email</span>}
                <span className="animate-otp-caret ml-0.5 inline-block h-[26px] w-[2px] bg-ink" />
              </div>
            }
          />

          {/* the key: bezel, face, and the word on the face */}
          <Solid
            x={bx}
            y={by}
            w={BW}
            d={BD}
            h={BH}
            z={bz}
            rise={rise}
            move="620ms var(--ease-out-soft)"
            material="#161616"
            topBg="var(--bezel-dark)"
            topShadow="inset 0 0 0 1px rgba(255,255,255,0.06)"
            shade={[lit(-1), lit(1)]}
            shadow={raised ? false : { dx: "calc(var(--lamp, 0) * -30px + 10px)", dy: "calc(var(--lamp, 0) * -30px + 10px)", opacity: 0.9, blur: 14 }}
          />
          <Solid
            x={bx + INSET}
            y={by + INSET}
            w={BW - INSET * 2}
            d={BD - INSET * 2}
            h={faceH}
            z={faceZ}
            rise={pressed || step === 0 ? press : rise}
            move="620ms var(--ease-out-soft)"
            material="#222"
            topBg={`linear-gradient(135deg, rgba(255,255,255,calc(0.05 + clamp(0, calc(var(--lamp, 0) * -0.12), 0.12))) 0%, transparent 45%), linear-gradient(315deg, rgba(255,255,255,clamp(0, calc(var(--lamp, 0) * 0.12), 0.12)) 0%, transparent 45%), var(--face-dark)`}
            topShadow="inset 0 1px 0 rgba(255,255,255,0.1)"
            shade={[lit(-1), lit(1)]}
            shadow={apart ? { dx: 0, dy: 0, opacity: 0.35, blur: 18 } : false}
          />
          {/* guides in the exploded view, up from the corners you can see */}
          {[
            [bx + INSET, by + INSET],
            [bx + INSET, by + BD - INSET],
            [bx + BW - INSET, by + BD - INSET],
          ].map(([gx, gy], i) => (
            <Fragment key={i}>
              <Riser x={gx} y={gy} from={bz + BH} to={apart ? faceZ : bz + BH} rise={rise} />
              <Riser x={gx} y={gy} from={faceZ + faceH} to={apart ? inkZ : faceZ + faceH} rise={rise} />
            </Fragment>
          ))}
          {/* the word: the third layer, a sheet that lifts off the face */}
          <Solid
            x={bx + INSET}
            y={by + INSET}
            w={BW - INSET * 2}
            d={BD - INSET * 2}
            h={0}
            z={inkZ}
            rise={pressed || step === 0 ? press : rise}
            move="620ms var(--ease-out-soft)"
            material={false}
            topBg={apart ? "rgba(255, 255, 255, 0.35)" : "transparent"}
            topShadow={apart ? "inset 0 0 0 1px var(--ink-faint)" : "none"}
            top={
              <div
                className="absolute inset-0 grid place-items-center text-[26px] font-medium tracking-[-0.01em]"
                style={{ color: apart ? "var(--ink)" : "#fff", textShadow: apart ? "none" : "0 -1px 0 rgba(0,0,0,0.5)", transition: "color 300ms ease" }}
              >
                subscribe
              </div>
            }
          />
        </World>

        {/* the lamp, hanging from above, only while it's the subject */}
        <div
          aria-hidden
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full"
          style={{
            left: "calc(50% + var(--iso-shift) + var(--lamp-sx, 0px) * var(--iso-scale))",
            top: "calc(50% + var(--iso-lift) - 215px * var(--iso-scale))",
            opacity: lamp ? 1 : 0,
            transition: "opacity 400ms ease",
          }}
        >
          <span className="absolute bottom-full left-1/2 h-[600px] w-px -translate-x-1/2 bg-ink/40" />
          <Lamp lit width={64} />
        </div>

        {/* what's what */}
        <Callout size={SIZE} show={step === 0} at={[bx + BW - INSET, by + BD / 2, BH + FH]} name="face" />
        <Callout size={SIZE} show={step === 0} at={[bx + BW, by + BD, 4]} name="bezel" />
        <Callout size={SIZE} show={apart} at={[bx + BW - INSET, by + BD / 2, BH + LIFT_INK]} name="word" />
        <Callout size={SIZE} show={apart} at={[bx + BW - INSET, by + BD / 2, BH + LIFT_FACE + FH]} name="face" />
        <Callout size={SIZE} show={apart} at={[bx + BW, by + BD, 4]} name="bezel" />
        <Callout size={SIZE} show={lamp} at={[bx, by + BD / 2, 8]} name="highlight" side="left" />
        <Callout size={SIZE} show={lamp} at={[bx + BW + 40, by + BD + 40, 0]} name="shadow" />
        <Callout size={SIZE} show={raised} at={[HOLE.x + 40, HOLE.y + HOLE.d, 2]} name="field, cut in" side="left" />
        <Callout size={SIZE} show={raised} at={[bx + BW - INSET, by + BD / 2, PZ + BH + FH]} name="key, stands up" />
      </div>
    </div>
  );
}
