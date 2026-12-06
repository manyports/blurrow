import { Collapsible } from "@/components/ui/Collapsible";

export default function CollapsibleFramed() {
  return (
    <div className="w-full max-w-sm">
      <Collapsible framed title="what's included" meta="4 items" defaultOpen>
        unlimited projects, custom domains, preview deploys for every branch, and email support within a day.
      </Collapsible>
    </div>
  );
}
