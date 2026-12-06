import { ResizablePanels } from "@/components/ui/ResizablePanels";

export default function ResizablePanelsVertical() {
  return (
    <ResizablePanels
      direction="vertical"
      className="h-72 w-full max-w-md"
      defaultSize={60}
      first={<pre className="p-4 font-mono text-[12px] leading-relaxed text-ink-body">{`select name, total\nfrom orders\nwhere status = 'paid'\norder by total desc;`}</pre>}
      second={<p className="p-4 text-[12.5px] text-ink-muted">4 rows · 12 ms</p>}
    />
  );
}
