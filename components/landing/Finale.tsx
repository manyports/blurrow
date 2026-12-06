import Link from "next/link";
import { author, npmUrl, pkg, repo } from "@/lib/site";
import { CopyCommand } from "./CopyCommand";
import { InstallKey } from "./InstallKey";
import { RequestPart, StarCounter } from "./OpenSource";
import { underline } from "./sketch";

const hand = { fontFamily: "var(--font-hand), cursive" } as const;
const pencil = { fill: "none", stroke: "var(--ink-label)", strokeWidth: 1.3, strokeLinecap: "round", strokeLinejoin: "round" } as const;

/* =) stood upright: two eyes and a wide smile, each put down in one firm
   stroke with a fat pencil. The smile's ends turn up a little, like it
   means it.                                                        */
function Smiley() {
  const line = { fill: "none", stroke: "currentColor", strokeWidth: 5, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  return (
    <svg viewBox="0 0 100 92" role="img" aria-label="=)" className="h-[72px] w-[78px] shrink-0 rotate-[-8deg] text-ink sm:h-[88px] sm:w-[96px]">
      <path d="M36,12 C35.5,20 35.8,28 36.6,35" style={line} />
      <path d="M64,10 C63.6,18 63.9,26 64.8,33" style={line} />
      <path d="M12,52 C17,49 18,53 20,57 C30,78 70,80 82,54 C84,50 86,47 91,49" style={line} />
    </svg>
  );
}

/* One tile of the closing floor: a number, what it's for, and the thing itself */
function Tile({
  n,
  title,
  note,
  id,
  className = "",
  style,
  children,
}: {
  n: string;
  title: string;
  note?: React.ReactNode;
  id?: string;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}) {
  return (
    <div id={id} className={["flex scroll-mt-28 flex-col gap-5 p-6 sm:p-8", className].join(" ")} style={{ background: "var(--iso-floor)", ...style }}>
      <div className="flex items-baseline gap-3">
        <span className="text-[12.5px] tabular-nums text-ink-faint">{n}</span>
        <p className="text-[19px] font-medium tracking-[-0.02em] text-ink">{title}</p>
      </div>
      {children}
      {note && <p className="mt-auto text-[13.5px] leading-[1.55] text-ink-muted text-pretty">{note}</p>}
    </div>
  );
}

/* The end of the page: one key on the floor that sets the whole kit up,
   and around it, the other ways in. Then the two things you can do for
   it, on the same floor, and a signed note from the person who made it. */
export function Finale({ command, stars }: { command: string; stars: number | null }) {
  const footLink = "underline decoration-ink-ghost underline-offset-[3px] transition-colors hover:text-ink";

  return (
    <div className="flex flex-col">
      <div className="relative overflow-hidden rounded-20" style={{ background: "var(--iso-floor)", boxShadow: "0 0 0 1px var(--iso-line)" }}>
        {/* the words, laid on the floor beside the key; they let the key through */}
        <div className="pointer-events-none relative z-10 flex flex-col gap-5 px-6 pt-8 sm:px-10 sm:pt-12 lg:absolute lg:left-0 lg:top-0 lg:max-w-[480px] lg:pl-14 lg:pt-14 [&_a]:pointer-events-auto [&_button]:pointer-events-auto">
          <p className="text-[13px] font-medium text-ink-muted">get started</p>
          <h2 className="text-[clamp(44px,6.4vw,88px)] font-medium leading-[0.95] tracking-[-0.06em] text-ink">ready when you are.</h2>
          <p className="max-w-[36ch] text-[17px] leading-[1.6] text-ink-body text-pretty">
            one key sets up the whole kit. or take only the parts you want, as files that are yours to change.
          </p>
          <div className="flex flex-col items-start gap-1">
            <CopyCommand quiet command={`npx ${pkg} add button tabs`} />
            <Link href="/docs/installation" className="link-slide px-1 text-[14.5px] font-medium text-ink">
              read the installation guide →
            </Link>
          </div>
        </div>
        <InstallKey command={command} />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-px overflow-hidden rounded-20 lg:grid-cols-2" style={{ background: "var(--iso-line)", boxShadow: "0 0 0 1px var(--iso-line)" }}>
        {/* the part nobody has made yet */}
        <Tile
          n="01"
          id="request"
          title="ask for a part"
          style={{ background: "repeating-linear-gradient(135deg, var(--iso-floor) 0 9px, var(--iso-line) 9px 10px)" }}
          note="it opens as an issue on github, with your words as its title."
        >
          <RequestPart />
        </Tile>

        {/* the stars */}
        <Tile
          n="02"
          title="star it"
          note={
            <>
              a star is how other people find blurrow, and it tells me to keep going.{" "}
              <a href={`${repo.url}/blob/main/CONTRIBUTING.md`} target="_blank" rel="noopener" className={footLink}>
                how to contribute
              </a>{" "}
              ·{" "}
              <a href={npmUrl} target="_blank" rel="noopener" className={footLink}>
                npm
              </a>
            </>
          }
        >
          <StarCounter stars={stars} />
        </Tile>
      </div>

      {/* the sign-off, in the hand that wrote it */}
      <figure className="m-0 mt-14 flex items-center gap-6 self-end sm:mt-16 sm:gap-8">
        <div className="flex flex-col gap-3">
          <blockquote className="m-0 max-w-[26ch] text-[clamp(22px,2.2vw,27px)] font-medium leading-[1.2] text-ink-label" style={hand}>
            thanks for reading all the way down here. if you make something with it, i&apos;d really like to see it.
          </blockquote>
          <figcaption className="relative self-start text-[22px] font-semibold text-ink" style={hand}>
            <a href={author.site} target="_blank" rel="noopener" className="hover:text-ink-body">
              — {author.handle.replace("@", "")}
            </a>
            <svg viewBox="0 0 140 10" className="absolute -bottom-2 left-3 h-[10px] w-[120px] overflow-visible" aria-hidden>
              <path d={underline(0, 5, 140, 19)} style={pencil} />
            </svg>
          </figcaption>
        </div>
        <Smiley />
      </figure>
    </div>
  );
}
