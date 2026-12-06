import { SegmentedControl } from "@/components/ui/SegmentedControl";

const icon = (d: string) => (
  <svg aria-hidden width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d={d} />
  </svg>
);

export default function SegmentedControlIcons() {
  return (
    <SegmentedControl
      size="sm"
      defaultValue="grid"
      options={[
        { value: "list", ariaLabel: "list view", label: icon("M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01") },
        { value: "grid", ariaLabel: "grid view", label: icon("M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z") },
        { value: "board", ariaLabel: "board view", label: icon("M4 4h4v16H4zM10 4h4v10h-4zM16 4h4v13h-4z") },
      ]}
    />
  );
}
