import { Sparkline } from "@/components/ui/Sparkline";

const rows = [
  { name: "visitors", value: "24.9k", data: [22, 28, 26, 35, 40, 38, 52, 48, 60, 58, 72] },
  { name: "sign-ups", value: "1,204", data: [40, 42, 39, 45, 44, 50, 49, 55, 53, 58, 61] },
  { name: "churn", value: "2.1%", data: [9, 8, 9, 7, 8, 6, 7, 5, 6, 5, 4] },
];

export default function SparklineDemo() {
  return (
    <div className="flex w-full max-w-sm flex-col divide-y divide-line">
      {rows.map((r) => (
        <div key={r.name} className="flex items-center gap-4 py-3">
          <span className="w-20 text-[13px] text-ink-muted">{r.name}</span>
          <Sparkline data={r.data} height={32} fill={false} className="flex-1" label={`${r.name} over the last 11 days`} />
          <span className="w-14 text-right text-[13px] font-medium tabular-nums text-ink">{r.value}</span>
        </div>
      ))}
    </div>
  );
}
