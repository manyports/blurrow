import { Badge } from "@/components/ui/Badge";
import { ScrollArea } from "@/components/ui/ScrollArea";

const tags = ["all", "design", "engineering", "product", "research", "marketing", "sales", "support", "finance", "legal", "people"];

export default function ScrollAreaHorizontal() {
  return (
    <div className="w-full max-w-sm">
      <ScrollArea orientation="horizontal" label="filters">
        <div className="flex w-max gap-2 py-1">
          {tags.map((t) => (
            <Badge key={t} variant={t === "all" ? "default" : "muted"}>
              {t}
            </Badge>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
