import { banner, ogSize } from "@/lib/og";
import { getEntry } from "@/lib/registry";

const size = ogSize;

/* One image per component, with its own alt text */
export async function generateImageMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const entry = getEntry((await params).slug);
  return [
    {
      id: "banner",
      size,
      contentType: "image/png",
      alt: entry ? `The blurrow ${entry.name} component: ${entry.description}` : "Banner for a blurrow component",
    },
  ];
}

/* Each component's banner: the shared drawing, with the component's
   name and its first line, and the floor around the key lit in its
   category's colour.                                              */
export default async function ComponentImage({ params }: { params: Promise<{ slug: string }>; id: Promise<string | number> }) {
  const entry = getEntry((await params).slug);
  const name = entry?.name ?? "component";
  // archivo has no ⌘ glyph. Keep it to the first sentence when that's
  // enough to stand alone; otherwise cut at a word, not mid-word
  const full = (entry?.description ?? "").replace(/⌘/g, "cmd+");
  const first = full.match(/^.+?\.(?=\s|$)/)?.[0] ?? full;
  const short = first.length >= 24 && first.length <= 96 ? first : full;
  const description = short.length > 96 ? short.slice(0, short.lastIndexOf(" ", 93)) + "…" : short;

  return banner({ where: entry?.category, title: name, line: description, category: entry?.category });
}
