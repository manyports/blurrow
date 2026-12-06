/* eslint-disable @next/next/no-img-element */
import { ImageCompare } from "@/components/ui/ImageCompare";

export default function ImageCompareDemo() {
  return (
    <ImageCompare
      className="w-full max-w-lg"
      before={<img src="/examples/valley-day.svg" alt="the valley by day" draggable={false} />}
      after={<img src="/examples/valley-night.svg" alt="the same valley at night" draggable={false} />}
      beforeLabel="day"
      afterLabel="night"
    />
  );
}
