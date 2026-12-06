"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

export default function ConfirmDialogSimple() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        sign out
      </Button>
      <ConfirmDialog
        open={open}
        onClose={() => setOpen(false)}
        // returning a promise keeps the dialog open, with a spinner, until it settles
        onConfirm={() => new Promise((r) => setTimeout(r, 900))}
        title="sign out of every device?"
        description="you'll need to sign in again on your phone and laptop."
        confirmLabel="sign out"
      />
    </>
  );
}
