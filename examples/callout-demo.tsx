import { Callout } from "@/components/ui/Callout";

export default function CalloutDemo() {
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <Callout title="heads up">exports run overnight, so today&apos;s changes show up tomorrow.</Callout>
      <Callout variant="tip">press ⌘k anywhere to jump to a project.</Callout>
      <Callout variant="warning" title="almost out of space">you&apos;ve used 92% of your plan&apos;s storage.</Callout>
      <Callout variant="danger">deleting a team removes every project in it.</Callout>
    </div>
  );
}
