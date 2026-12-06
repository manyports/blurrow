import { banner, bannerMeta } from "@/lib/og";
import { registry } from "@/lib/registry";

export function generateImageMetadata() {
  return bannerMeta("The blurrow components banner: all components, beside an ink key standing on a floor of pastel tiles.");
}

export default async function Image() {
  return banner({ where: "docs", title: "all components", line: `${registry.length} parts, every one in the same light.` });
}
