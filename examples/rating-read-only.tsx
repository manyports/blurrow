import { Rating } from "@/components/ui/Rating";

export default function RatingReadOnly() {
  return (
    <div className="flex flex-col gap-3">
      <Rating readOnly value={4.6} label="4.6 · 2,318 reviews" />
      <Rating readOnly value={3.2} size="sm" label="3.2" />
    </div>
  );
}
