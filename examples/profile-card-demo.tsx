"use client";

import { Button } from "@/components/ui/Button";
import { ProfileCard } from "@/components/ui/ProfileCard";
import { useToast } from "@/components/ui/Toast";

export default function ProfileCardDemo() {
  const { toast } = useToast();
  return (
    <div className="w-full max-w-sm">
      <ProfileCard
        name="ada lovelace"
        description="design engineer on the payments team. usually around 9 to 5, gmt."
        action={
          <Button variant="primary" size="sm" onClick={() => toast({ title: "message sent to ada", variant: "success" })}>
            message
          </Button>
        }
      />
    </div>
  );
}
