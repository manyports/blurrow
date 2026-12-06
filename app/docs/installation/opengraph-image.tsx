import { banner, bannerMeta } from "@/lib/og";

export function generateImageMetadata() {
  return bannerMeta("The blurrow installation banner: one command sets up the whole kit, beside an ink key standing on a floor of pastel tiles.");
}

export default async function Image() {
  return banner({ where: "docs", title: "installation", line: "one command sets up the whole kit." });
}
