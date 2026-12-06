import { ScrollProgress } from "@/components/ui/ScrollProgress";

export default function ScrollProgressDemo() {
  return (
    <>
      <ScrollProgress />
      <p className="text-[13px] text-ink-muted">scroll the page and the bar at the very top fills as you go.</p>
    </>
  );
}
