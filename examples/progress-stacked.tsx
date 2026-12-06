import { Progress } from "@/components/ui/Progress";

export default function ProgressStacked() {
  return (
    <div className="w-full max-w-sm flex flex-col gap-3">
      <Progress label="storage used" value={76} showValue />
      <Progress label="quarterly goal" value={52} showValue />
      <Progress label="storage used" value={88} showValue />
      <Progress label="onboarding" value={30} showValue />
    </div>
  );
}
