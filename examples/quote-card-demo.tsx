import { QuoteCard } from "@/components/ui/QuoteCard";

export default function QuoteCardDemo() {
  return (
    <div className="w-full max-w-sm">
      <QuoteCard
        quote="we moved our whole checkout over in a weekend. nobody noticed, which was the point."
        author="june okafor"
        role="engineering lead, northwind"
      />
    </div>
  );
}
