"use client";

import { useState } from "react";
import { Knob } from "@/components/ui/Knob";

export default function KnobDemo() {
  const [volume, setVolume] = useState(62);
  return <Knob label="volume" value={volume} onChange={setVolume} showValue={(v) => `${v}%`} />;
}
