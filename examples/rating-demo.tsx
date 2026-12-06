"use client";

import { useState } from "react";
import { Rating } from "@/components/ui/Rating";

export default function RatingDemo() {
  const [stars, setStars] = useState(4);
  return (
    <Rating
      label="how was your delivery?"
      value={stars}
      onChange={setStars}
      labels={["awful", "poor", "okay", "good", "great"]}
    />
  );
}
