import { banner, bannerMeta } from "@/lib/og";

export function generateImageMetadata() {
  return bannerMeta("The blurrow introduction banner: what it is and how it's made, beside an ink key standing on a floor of pastel tiles.");
}

export default async function Image() {
  return banner({ where: "docs", title: "introduction", line: "what it is, and how it's made." });
}
