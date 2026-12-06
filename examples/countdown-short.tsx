"use client";

import { useState } from "react";
import { Countdown } from "@/components/ui/Countdown";

export default function CountdownShort() {
  const [ends] = useState(() => Date.now() + 9 * 60 * 1000 + 41 * 1000);
  return <Countdown to={ends} units={["minutes", "seconds"]} size="sm" labels={{ minutes: "min", seconds: "sec" }} />;
}
