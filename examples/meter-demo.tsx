"use client";

import { Meter } from "@/components/ui/Meter";

export default function MeterDemo() {
  return (
    <div className="flex flex-wrap items-end justify-center gap-8">
      <Meter label="disk used" value={82} low={60} high={80} optimum={20} format={(v) => `${v}%`} />
      <Meter label="uptime score" value={97} low={80} high={95} optimum={100} />
      <Meter label="cpu" value={34} size="sm" format={(v) => `${v}%`} />
    </div>
  );
}
