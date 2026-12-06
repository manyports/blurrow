import { ResizablePanels } from "@/components/ui/ResizablePanels";

export default function ResizablePanelsDemo() {
  return (
    <ResizablePanels
      className="h-64 w-full"
      defaultSize={35}
      minSize={20}
      first={
        <div className="flex flex-col gap-1 p-3 text-[13px]">
          {["inbox", "starred", "sent", "drafts", "archive"].map((f, i) => (
            <span key={f} className={["rounded-8 px-2.5 py-1.5", i === 0 ? "bg-surface-active font-medium text-ink" : "text-ink-body"].join(" ")}>
              {f}
            </span>
          ))}
        </div>
      }
      second={
        <div className="p-5">
          <p className="text-[14px] font-semibold text-ink">your order has shipped</p>
          <p className="mt-2 text-[13px] leading-relaxed text-ink-body">
            it&apos;s on its way and should be with you thursday. drag the handle, or focus it and use the arrow keys.
          </p>
        </div>
      }
    />
  );
}
