import { Alert } from "@/components/ui/Alert";

export default function AlertVariants() {
  return (
    <div className="w-full max-w-md flex flex-col gap-2.5">
      <Alert variant="default" title="new version available" description="blurrow v1.1.0 is ready to install." />
      <Alert variant="success" title="payment received" description="the invoice is on its way to your inbox." />
      <Alert variant="warning" title="storage almost full" description="you've used 92% of your plan's space." />
      <Alert variant="error" title="upload failed" description="check your connection and try again." />
    </div>
  );
}
