"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { repo } from "@/lib/site";
import { playClick } from "./click";

function Star({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 2.8l2.83 5.74 6.33.92-4.58 4.46 1.08 6.3L12 17.25l-5.66 2.97 1.08-6.3L2.84 9.46l6.33-.92L12 2.8z" />
    </svg>
  );
}

const CELL_H = 64;

/* A mechanical counter: each digit sits in its own sunken window on a
   strip of 0–9, and the strips roll to the count the first time the
   counter is seen, the far-right wheel travelling last.            */
function Odometer({ value }: { value: number | null }) {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { threshold: 0.6 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // as many windows as the count needs, and one more resting at zero, so
  // it reads as a counter without shouting how far it has to go
  const count = String(value ?? 0);
  const digits = count.padStart(count.length + 1, "0").split("").map(Number);
  const firstSignificant = digits.findIndex((d) => d !== 0);

  return (
    <div ref={ref} role="img" aria-label={`${value ?? 0} stars`} className="flex gap-1.5">
      {digits.map((d, i) => (
        <span
          key={i}
          className="relative block w-[46px] overflow-hidden rounded-11"
          style={{ height: CELL_H, background: "var(--field)", boxShadow: "var(--field-shadow)" }}
        >
          <span
            className="absolute inset-x-0 top-0 flex flex-col"
            style={{
              transform: `translateY(${-(seen ? d : 0) * CELL_H}px)`,
              transition: `transform 1400ms cubic-bezier(0.2, 0.9, 0.25, 1) ${i * 140}ms`,
            }}
          >
            {Array.from({ length: 10 }, (_, n) => (
              <span
                key={n}
                className={[
                  "grid shrink-0 place-items-center text-[30px] font-medium tabular-nums tracking-[-0.02em]",
                  // the zeros in front of the count are quieter than the count
                  firstSignificant < 0 || i < firstSignificant ? "text-ink-ghost" : "text-ink",
                ].join(" ")}
                style={{ height: CELL_H }}
              >
                {n}
              </span>
            ))}
          </span>
          {/* glass over the window: a little light at the top, shade at the foot */}
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.05) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 70%, rgba(0,0,0,0.06) 100%)" }}
          />
        </span>
      ))}
    </div>
  );
}

function StarKey() {
  const [pressed, setPressed] = useState(false);
  return (
    <a
      href={repo.url}
      target="_blank"
      rel="noopener"
      aria-label="star blurrow on github"
      onPointerDown={() => {
        setPressed(true);
        playClick({ pitch: 1.1, volume: 0.12 });
      }}
      onPointerUp={() => setPressed(false)}
      onPointerLeave={() => setPressed(false)}
      className="group block rounded-18 p-[3px] outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
      style={{ background: "var(--bezel)", boxShadow: "var(--bezel-shadow)" }}
    >
      <span
        className="flex h-[58px] items-center gap-2.5 rounded-15 px-5 text-[15px] font-medium text-ink transition-[box-shadow,transform] duration-150"
        style={{
          background: "var(--face)",
          boxShadow: pressed ? "var(--face-pressed)" : "var(--face-shadow)",
          transform: pressed ? "translateY(1px)" : "none",
          textShadow: "var(--emboss)",
        }}
      >
        <span className="text-amber-500 transition-[filter,transform] duration-300 ease-[var(--ease-spring)] group-hover:scale-110 group-hover:[filter:drop-shadow(0_0_6px_rgba(245,158,11,0.55))]">
          <Star size={18} />
        </span>
        star it
      </span>
    </a>
  );
}

/* A few parts people might want, to start from instead of a blank field */
const suggestions = ["a rich text toolbar", "a calendar heatmap", "a mention picker", "a tour"];

/* A small raised key that drops its words into the field */
function SuggestionKey({ label, onPick }: { label: string; onPick: () => void }) {
  const [pressed, setPressed] = useState(false);
  return (
    <button
      type="button"
      onClick={onPick}
      onPointerDown={() => {
        setPressed(true);
        playClick({ pitch: 1.3, volume: 0.07 });
      }}
      onPointerUp={() => setPressed(false)}
      onPointerLeave={() => setPressed(false)}
      className="h-8 cursor-pointer rounded-10 px-3 text-[12.5px] font-medium text-ink-label transition-[box-shadow,transform,color] duration-150 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
      style={{
        background: "var(--face)",
        boxShadow: pressed ? "var(--face-pressed)" : "var(--key-shadow)",
        transform: pressed ? "translateY(1px)" : "none",
      }}
    >
      {label}
    </button>
  );
}

/* Asking for a part: a field, a key that opens it as an issue on
   github with your words as its title, and a few to start from.   */
export function RequestPart() {
  const [idea, setIdea] = useState("");

  const send = () => {
    if (!idea.trim()) {
      document.getElementById("blurrow-idea")?.focus();
      return;
    }
    const params = new URLSearchParams({ title: idea.trim(), body: "_sent from blurrow.org_" });
    window.open(`${repo.url}/issues/new?${params}`, "_blank", "noopener");
  };

  return (
    <form
      aria-label="request a part"
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        send();
      }}
    >
      <div className="flex gap-2.5">
        <div className="min-w-0 flex-1">
          <Input
            id="blurrow-idea"
            aria-label="what should blurrow have?"
            placeholder="a rich text toolbar"
            value={idea}
            onChange={(e) => setIdea(e.target.value)}
            maxLength={120}
            fullWidth
          />
        </div>
        <Button type="submit">send</Button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {suggestions.map((sug) => (
          <SuggestionKey
            key={sug}
            label={sug}
            onPick={() => {
              setIdea(sug);
              document.getElementById("blurrow-idea")?.focus();
            }}
          />
        ))}
      </div>
    </form>
  );
}

/* The stars, on a counter that rolls, and the key that adds one */
export function StarCounter({ stars }: { stars: number | null }) {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Odometer value={stars} />
      <StarKey />
    </div>
  );
}

