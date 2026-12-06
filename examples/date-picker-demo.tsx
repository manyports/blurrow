"use client";

import { useState } from "react";
import { DatePicker } from "@/components/ui/DatePicker";

export default function DatePickerDemo() {
  const [date, setDate] = useState<Date | null>(null);
  return <DatePicker label="start date" value={date} onChange={setDate} clearable />;
}
