"use client";

import { useState } from "react";
import { SegmentedControl } from "@/components/ui/SegmentedControl";

export default function SegmentedControlDemo() {
  const [billing, setBilling] = useState("monthly");
  return (
    <SegmentedControl
      label="billing"
      value={billing}
      onChange={setBilling}
      options={[
        { value: "monthly", label: "monthly" },
        { value: "yearly", label: "yearly" },
        { value: "lifetime", label: "lifetime" },
      ]}
    />
  );
}
