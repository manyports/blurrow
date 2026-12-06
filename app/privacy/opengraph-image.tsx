import { banner, bannerMeta } from "@/lib/og";

export function generateImageMetadata() {
  return bannerMeta("The blurrow privacy banner, beside an ink key standing on a floor of pastel tiles.");
}

export default async function Image() {
  return banner({ title: "privacy", line: "what this site keeps, and what it doesn't." });
}
