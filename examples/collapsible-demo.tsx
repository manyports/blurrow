import { Collapsible } from "@/components/ui/Collapsible";
import { Toggle } from "@/components/ui/Toggle";

export default function CollapsibleDemo() {
  return (
    <div className="w-full max-w-sm">
      <Collapsible title="advanced settings">
        <div className="flex flex-col gap-4 pt-1">
          <Toggle label="verbose logging" description="keeps a week of detailed logs." />
          <Toggle label="preview deploys" defaultChecked description="a link for every branch." />
        </div>
      </Collapsible>
    </div>
  );
}
