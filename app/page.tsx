import Link from "next/link";
import { Caveat } from "next/font/google";
import { JsonLd } from "@/components/docs/JsonLd";
import { Faq } from "@/components/landing/Faq";
import { Footer } from "@/components/landing/Footer";
import { Finale } from "@/components/landing/Finale";
import { FloorPlan } from "@/components/landing/FloorPlan";
import { Hero } from "@/components/landing/Hero";
import { HowItsMade } from "@/components/landing/TakenApart";
import { TwoCuts } from "@/components/landing/TwoCuts";
import { examples } from "@/examples";
import { categories, largeStage, registry } from "@/lib/registry";
import { getStars } from "@/lib/github";
import { authorLd } from "@/lib/seo";
import { initCommand, npmUrl, pkg, repo, siteDescription, siteName, siteUrl } from "@/lib/site";

/* The pencil the closing note is written in. Self-hosted at build
   time, and only this page asks for it.                           */
const hand = Caveat({ subsets: ["latin"], variable: "--font-hand", weight: ["500", "600"] });

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className="text-[13px] font-medium text-ink-muted">{children}</p>;
}

function Title({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <h2 className={["text-[clamp(36px,5vw,64px)] font-medium leading-[1] tracking-[-0.05em] text-ink text-balance", className].join(" ")}>
      {children}
    </h2>
  );
}

function Lede({ children }: { children: React.ReactNode }) {
  return <p className="max-w-[42ch] text-[17px] leading-[1.6] text-ink-body text-pretty">{children}</p>;
}

export default async function Home() {
  const stars = await getStars();
  const count = registry.length;
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", "@id": `${siteUrl}/#website`, url: siteUrl, name: siteName, alternateName: "blurrow/ui", description: siteDescription, inLanguage: "en", publisher: authorLd },
      {
        "@type": "SoftwareSourceCode",
        "@id": `${siteUrl}/#code`,
        name: siteName,
        description: siteDescription,
        url: siteUrl,
        codeRepository: repo.url,
        programmingLanguage: ["TypeScript", "React", "CSS"],
        runtimePlatform: "React 19 and Tailwind CSS v4",
        license: "https://opensource.org/licenses/MIT",
        author: authorLd,
        isAccessibleForFree: true,
        sameAs: [repo.url, npmUrl],
        ...(stars ? { interactionStatistic: { "@type": "InteractionCounter", interactionType: "https://schema.org/LikeAction", userInteractionCount: stars } } : {}),
        targetProduct: { "@type": "SoftwareApplication", name: pkg, applicationCategory: "DeveloperApplication", operatingSystem: "Any", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } },
      },
    ],
  };

  return (
    <>
      <JsonLd data={ld} />
      <main className={["mx-auto max-w-[1240px] px-4 sm:px-6", hand.variable].join(" ")}>
        <Hero />

        {/* ── One object, taken through how it's made ──────────── */}
        <section id="how-its-made" className="scroll-mt-24 pt-24 sm:pt-32 lg:pt-40">
          <div className="flex flex-col gap-5 md:max-w-[72%] lg:max-w-[58%]">
            <Eyebrow>how it&apos;s made</Eyebrow>
            <Title>bezels, faces, and one lamp. that&apos;s the kit.</Title>
          </div>
          <div className="mt-10 sm:mt-14">
            <HowItsMade />
          </div>
        </section>

        {/* ── Every part, laid out, one of them on the bench ──── */}
        <section id="parts" className="scroll-mt-24 pt-24 sm:pt-32 lg:pt-40">
          <div className="grid grid-cols-1 items-end gap-6 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:gap-10 lg:gap-14">
            <div className="flex flex-col gap-5">
              <Eyebrow>the parts</Eyebrow>
              <Title>{count} parts, laid out on one floor.</Title>
            </div>
            <div className="flex flex-col gap-4">
              <Lede>
                every part in the kit is a tile here, in its category&apos;s colour. pick one and it stands up onto the
                bench, working, with the line that adds it to your project.
              </Lede>
              <Link href="/docs/components" className="link-slide self-start text-[15px] font-medium text-ink">
                or browse them in the docs →
              </Link>
            </div>
          </div>
          <div className="mt-10 sm:mt-14">
            <FloorPlan
              categories={categories}
              parts={registry.map((e) => {
                const Example = examples[e.examples[0].name];
                return { slug: e.slug, name: e.name, category: e.category, description: e.description, large: largeStage.has(e.slug), demo: <Example /> };
              })}
            />
          </div>
        </section>

        {/* ── The same parts, cut and lit four ways ────────────── */}
        <section id="make-it-yours" className="scroll-mt-24 pt-24 sm:pt-32 lg:pt-40">
          <div className="grid grid-cols-1 items-end gap-6 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:gap-10 lg:gap-14">
            <div className="flex flex-col gap-5">
              <Eyebrow>make it yours</Eyebrow>
              <Title>two cuts. two lamps.</Title>
            </div>
            <div className="flex flex-col gap-4">
              <Lede>
                astana turns its corners soft and tokyo cuts them tight. light or dark is the lamp&apos;s call. either way
                it&apos;s one attribute, on the whole page or on any part of it, and every part works in all four.
              </Lede>
              <Link href="/docs/installation#variants" className="link-slide self-start text-[15px] font-medium text-ink">
                how to switch →
              </Link>
            </div>
          </div>
          <div className="mt-10 sm:mt-14">
            <TwoCuts />
          </div>
        </section>

        {/* ── What people ask first ───────────────────────────── */}
        <section id="faq" className="scroll-mt-24 pt-24 sm:pt-32 lg:pt-40">
          <Faq />
        </section>

        {/* ── The end ──────────────────────────────────────────── */}
        <section id="get-started" className="scroll-mt-24 pb-28 pt-32 sm:pt-44">
          <Finale command={initCommand} stars={stars} />
        </section>
      </main>

      <Footer />
    </>
  );
}
