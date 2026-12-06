import { Lightbox } from "@/components/ui/Lightbox";

const photos = [
  { src: "/examples/dunes.svg", alt: "orange dunes under a low sun", caption: "dunes, late afternoon" },
  { src: "/examples/fjord.svg", alt: "blue ridges over a still fjord", caption: "the fjord, early" },
  { src: "/examples/meadow.svg", alt: "green hills under a pale sun", caption: "meadow" },
  { src: "/examples/dusk.svg", alt: "purple hills at dusk", caption: "dusk" },
  { src: "/examples/peaks.svg", alt: "grey mountain ranges", caption: "the peaks" },
  { src: "/examples/coast.svg", alt: "a sandy coast and blue sea", caption: "coast" },
];

export default function LightboxDemo() {
  return <Lightbox images={photos} columns={3} className="w-full max-w-lg" />;
}
