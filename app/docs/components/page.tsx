import type { Metadata } from "next";
import { JumpRow } from "@/components/docs/JumpRow";
import { Swatch } from "@/components/docs/Swatch";
import Link from "next/link";
import { PageTitle } from "@/components/docs/Prose";
import { JsonLd } from "@/components/docs/JsonLd";
import { entriesByCategory, registry } from "@/lib/registry";
import { pageMetadata } from "@/lib/seo";
import { siteUrl } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: `All ${registry.length} React components for Tailwind CSS`,
  description:
    "Every blurrow component in one place, from buttons, inputs and selects to modals, toasts, tables and cards. Each has a live preview, examples and its source.",
  path: "/docs/components",
  image: "/docs/components/opengraph-image/banner",
  imageAlt: "The blurrow components banner: all components, beside an ink key standing on a floor of pastel tiles.",
});

export default function ComponentsIndexPage() {
  return (
    <div className="flex flex-col gap-12">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "blurrow/ui components",
          numberOfItems: registry.length,
          itemListElement: registry.map((e, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: e.name,
            url: `${siteUrl}/docs/components/${e.slug}`,
          })),
        }}
      />
      <PageTitle
        title="components"
        description={`all ${registry.length} of them, grouped by what they're for. every page has a live preview, a few examples and the source.`}
      />
      {/* below the sidebar's width, a way straight to each category */}
      <JumpRow className="-mt-4 lg:hidden" items={entriesByCategory().map(({ category }) => ({ key: category.replace(/\s+/g, "-"), label: category }))} />

      {entriesByCategory().map(({ category, entries }) => (
        <section key={category} id={category.replace(/\s+/g, "-")} className="flex scroll-mt-24 flex-col gap-4">
          <div className="flex items-center gap-2">
            <Swatch category={category} size={9} />
            <h2 className="text-[14px] font-semibold text-ink">{category}</h2>
            <span className="text-[13px] text-ink-faint tabular-nums">{entries.length}</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
            {entries.map((e) => (
              <Link
                key={e.slug}
                href={`/docs/components/${e.slug}`}
                className="group rounded-18 p-1 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                style={{ background: "var(--panel-bezel)", boxShadow: "var(--panel-shadow)" }}
              >
                <span
                  className="flex h-full flex-col gap-1 rounded-14 bg-panel-face px-4 py-3.5 transition-shadow duration-300"
                  style={{ boxShadow: "var(--panel-face-shadow)" }}
                >
                  <span className="flex items-center justify-between text-[14px] font-medium text-ink tracking-[-0.01em]">
                    {e.name}
                    <span className="text-ink-ghost transition-[transform,color] duration-300 group-hover:translate-x-0.5 group-hover:text-ink">
                      →
                    </span>
                  </span>
                  <span className="text-[12.5px] leading-[1.5] text-ink-muted line-clamp-2">{e.description}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
