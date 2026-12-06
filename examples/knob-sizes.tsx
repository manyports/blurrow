"use client";

import { Knob } from "@/components/ui/Knob";

export default function KnobSizes() {
  return (
    <div className="flex items-end gap-8">
      <Knob size="sm" label="gain" defaultValue={-6} min={-24} max={24} showValue={(v) => `${v > 0 ? "+" : ""}${v} db`} />
      <Knob size="md" label="warmth" defaultValue={40} />
      <Knob size="lg" label="speed" defaultValue={1.2} min={0.5} max={2} step={0.1} showValue={(v) => `${v.toFixed(1)}×`} />
    </div>
  );
}
