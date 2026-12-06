import { banner, ogSize } from "@/lib/og";
import { registry } from "@/lib/registry";

export const alt = "The blurrow banner: the headline, buttons you want to press, fields you want to fill in, beside an ink key standing on a floor of pastel tiles.";
export const size = ogSize;
export const contentType = "image/png";

/* The home page's banner: the hero's headline, split the way the hero splits it */
export default async function OpengraphImage() {
  return banner({ title: ["buttons you want to press,", "fields you want to fill in."], line: `${registry.length} react components with real depth.` });
}
