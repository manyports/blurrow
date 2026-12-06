"use client";

import { useState } from "react";
import { MultiSelect } from "@/components/ui/MultiSelect";

const regions = [
  { value: "us-east", label: "us east" },
  { value: "us-west", label: "us west" },
  { value: "eu-west", label: "eu west" },
  { value: "eu-central", label: "eu central" },
  { value: "ap-south", label: "asia pacific (mumbai)" },
  { value: "ap-east", label: "asia pacific (tokyo)" },
  { value: "sa-east", label: "south america", disabled: true },
];

export default function MultiSelectDemo() {
  const [picked, setPicked] = useState(["eu-west", "us-east"]);
  return (
    <MultiSelect
      label="regions"
      hint="your app runs in every region you pick."
      options={regions}
      value={picked}
      onChange={setPicked}
      placeholder="pick regions…"
    />
  );
}
