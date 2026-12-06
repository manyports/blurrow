"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useToast } from "@/components/ui/Toast";

export default function ConfirmDialogDemo() {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        delete workspace
      </Button>
      <ConfirmDialog
        open={open}
        onClose={() => setOpen(false)}
        onConfirm={() => toast({ title: "workspace deleted", variant: "success" })}
        title="delete acme studio?"
        description="every project, file and invite in it goes too. this can't be undone."
        confirmLabel="delete"
        tone="danger"
        hold
      />
    </>
  );
}
