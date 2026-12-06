import type { Metadata } from "next";
import { Pager } from "@/components/docs/Pager";
import { H2, InlineCode, P, PageTitle, TextLink } from "@/components/docs/Prose";
import { JsonLd } from "@/components/docs/JsonLd";
import { registry } from "@/lib/registry";
import { breadcrumbLd, pageMetadata } from "@/lib/seo";
import { initCommand, npmUrl, repo } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "What blurrow is and how it's made",
  description:
    "Where blurrow came from and the four ideas behind it: one light source, raised and sunken surfaces, a bezel holding a face, and motion that travels.",
  path: "/docs",
  image: "/docs/opengraph-image/banner",
  imageAlt: "The blurrow introduction banner: what it is and how it's made, beside an ink key standing on a floor of pastel tiles.",
});

const principles = [
  {
    title: "one light source",
    body: "every shadow assumes the light is right above the screen. top edges are lit, bottom edges sit in shade, and raised bits cast onto whatever holds them.",
  },
  {
    title: "raised and sunken",
    body: "things you press, like buttons and tab thumbs, sit above the surface. things you fill in, like inputs and tracks, sit below it.",
  },
  {
    title: "bezel and face",
    body: "buttons, cards, code blocks and menus are all built the same way. a bezel stays still and holds a face, and the face is the part that moves.",
  },
  {
    title: "motion",
    body: "when a control changes, the bit that changed slides to its new spot. if you've turned on reduced motion, everything just goes straight there.",
  },
];

export default function IntroductionPage() {
  return (
    <article className="max-w-3xl flex flex-col gap-10">
      <JsonLd data={breadcrumbLd([{ name: "home", path: "/" }, { name: "introduction", path: "/docs" }])} />
      <PageTitle
        title="introduction"
        description={`hi! blurrow/ui is ${registry.length} react components that share the same materials and the same light. they're meant to feel nice to press, type into and look at.`}
      />

      <section className="flex flex-col gap-4">
        <H2 id="what">what it is</H2>
        <P>
          it&apos;s for anything you build with react: product apps, dashboards, internal tools, marketing sites.
          every component is built with react and tailwind css v4, and gets its look from a small set of css tokens
          (gradients and layered shadows). it began as the kit behind a personal site and grew into its own thing.
        </P>
        <P>
          run <InlineCode>{initCommand}</InlineCode> in your project and it sets everything up: the package, the
          styles, the font. then import what you need. if you&apos;d rather tweak a component yourself,{" "}
          <InlineCode>npx @blurrow/ui add button</InlineCode> copies its source in. the{" "}
          <TextLink href="/docs/installation">installation page</TextLink> has the details.
        </P>
        <P>
          it&apos;s open source under the mit license, on{" "}
          <a href={repo.url} target="_blank" rel="noopener" className="link-slide font-medium text-ink">
            github
          </a>{" "}
          and{" "}
          <a href={npmUrl} target="_blank" rel="noopener" className="link-slide font-medium text-ink">
            npm
          </a>
          . issues, ideas and pull requests are all welcome.
        </P>
      </section>

      <section className="flex flex-col gap-5">
        <H2 id="principles">how it&apos;s made</H2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {principles.map((p) => (
            <div
              key={p.title}
              className="rounded-20 p-1.5"
              style={{ background: "var(--panel-bezel)", boxShadow: "var(--panel-shadow)" }}
            >
              <div className="h-full rounded-15 bg-panel-face p-5" style={{ boxShadow: "var(--panel-face-shadow)" }}>
                <p className="text-[14.5px] font-semibold tracking-[-0.01em] text-ink">{p.title}</p>
                <p className="mt-1.5 text-[13.5px] leading-[1.6] text-ink-muted">{p.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <Pager next={{ title: "installation", href: "/docs/installation" }} />
    </article>
  );
}
