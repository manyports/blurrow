import { LinkButton } from "@/components/docs/LinkButton";
import { registry } from "@/lib/registry";
import { IsoScene } from "./IsoScene";

/* A concave corner in the page's grey, where the words' corner meets
   the floor, so the floor's edge turns instead of stopping square  */
const r20 = "min(20px, calc(20px * var(--corner-scale, 1) + var(--corner-base, 0px)))";

function Fillet({ className }: { className: string }) {
  return (
    <span
      aria-hidden
      className={["absolute hidden lg:block", className].join(" ")}
      // as big as the floor's corner in this cut, so the two curves meet
      style={{ width: r20, height: r20, background: "radial-gradient(circle farthest-side at 100% 100%, transparent calc(100% - 0.5px), var(--page) 100%)" }}
    />
  );
}

/* The opening: the promise in big plain type, then the kit itself laid
   out on a floor, stepping through its categories. What it gets you and
   the way in are cut into the floor's corner.                     */
export function Hero() {
  const counts = registry.reduce<Record<string, number>>((acc, e) => ({ ...acc, [e.category]: (acc[e.category] ?? 0) + 1 }), {});

  return (
    <section className="pt-14 sm:pt-24">
      {/* Each clause starts its own line at every width; the split is the design */}
      <h1 className="text-[clamp(34px,5.6vw,80px)] font-medium leading-[1.02] tracking-[-0.05em]">
        <span className="block text-balance text-ink">buttons you want to press,</span>
        <span className="block text-balance text-ink-faint">fields you want to fill in.</span>
      </h1>

      <div className="relative mt-8 sm:mt-12">
        <div className="mb-10 flex flex-col items-start gap-8 lg:absolute lg:left-0 lg:top-0 lg:z-10 lg:mb-0 lg:rounded-br-20 lg:bg-page lg:pb-10 lg:pr-12">
          <p className="max-w-[42ch] text-[17px] leading-[1.55] text-ink-body text-pretty sm:text-[18px]">
            {registry.length} parts, cut from the same few materials and lit by the same light, so whatever you build with
            them feels made, not assembled.
          </p>
          <div className="flex flex-wrap gap-2.5">
            <LinkButton href="/docs/installation" variant="primary">
              get started
            </LinkButton>
            <LinkButton href="/docs/components" variant="secondary">
              browse components
            </LinkButton>
          </div>
          <Fillet className="left-full top-0" />
          <Fillet className="left-0 top-full" />
        </div>

        <IsoScene counts={counts} />
      </div>
    </section>
  );
}
