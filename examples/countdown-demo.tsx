"use client";

import { useState } from "react";
import { Countdown } from "@/components/ui/Countdown";

export default function CountdownDemo() {
  // A launch three days, four hours and a bit from whenever the page opens
  const [launch] = useState(() => Date.now() + ((3 * 24 + 4) * 60 + 12) * 60 * 1000 + 30 * 1000);
  return <Countdown to={launch} />;
}
