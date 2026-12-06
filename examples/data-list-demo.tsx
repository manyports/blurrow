import { Badge } from "@/components/ui/Badge";
import { DataList } from "@/components/ui/DataList";

export default function DataListDemo() {
  return (
    <div className="w-full max-w-sm">
      <DataList
        items={[
          { label: "status", value: <Badge>active</Badge> },
          { label: "owner", value: "ada lovelace" },
          { label: "created", value: "april 12, 2026" },
          { label: "region", value: "eu-west" },
        ]}
      />
    </div>
  );
}
