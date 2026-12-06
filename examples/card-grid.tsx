import { Button } from "@/components/ui/Button";
import { Card, CardGrid } from "@/components/ui/Card";

export default function CardGridDemo() {
  return (
    <CardGrid className="w-full">
      <Card
        theme="dark"
        title="changelog"
        subtitle="what shipped this week"
        actions={<Button variant="secondary" tone="dark" size="sm">read it</Button>}
      />
      <Card
        title="status page"
        subtitle="every service, live"
        actions={<Button variant="outline" size="sm">open</Button>}
      />
    </CardGrid>
  );
}
