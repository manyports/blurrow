import { MultiSelect } from "@/components/ui/MultiSelect";

export default function MultiSelectMax() {
  return (
    <MultiSelect
      label="topics"
      max={3}
      placeholder="up to three…"
      options={["design", "engineering", "product", "research", "marketing", "support"].map((t) => ({ value: t, label: t }))}
    />
  );
}
