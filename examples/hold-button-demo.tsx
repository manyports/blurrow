"use client";

import { HoldButton } from "@/components/ui/ConfirmDialog";
import { useToast } from "@/components/ui/Toast";

export default function HoldButtonDemo() {
  const { toast } = useToast();
  return (
    <HoldButton tone="danger" onConfirm={() => toast({ title: "api key revoked", variant: "success" })}>
      hold to revoke key
    </HoldButton>
  );
}
