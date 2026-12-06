"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { Button } from "./Button";
import { Modal } from "./Modal";
import { Spinner } from "./Spinner";

/* ── Hold button ──────────────────────────────────────────────────── */

interface HoldButtonProps {
  /** Fires once the button has been held all the way */
  onConfirm: () => void;
  children: React.ReactNode;
  /** How long to hold, in ms */
  duration?: number;
  /** danger fills red: for deleting, leaving, revoking */
  tone?: "default" | "danger";
  /** The same sizes as Button, so a hold key sits beside a plain one */
  size?: "sm" | "md" | "lg";
  disabled?: boolean;
  fullWidth?: boolean;
  className?: string;
}

/* Button's own geometry: bezel radius minus bezel padding is the face
   radius, so the curves stay concentric                            */
const holdSizes = {
  sm: { shell: "rounded-12 p-[3px]", face: "rounded-9 px-4 py-2 text-[13px]" },
  md: { shell: "rounded-13 p-[3px]", face: "rounded-10 px-5 py-2.5 text-sm" },
  lg: { shell: "rounded-15 p-[3.5px]", face: "rounded-11.5 px-7 py-3 text-[15px]" },
};

/* A primary key you have to hold down, for things that can't be undone.
   A fill sweeps across the face while it's held, the words turning
   colour as its edge passes, and drains back if it's let go early;
   when it reaches the end the key gives a small kick. Space and Enter
   hold it too.                                                      */
export function HoldButton({
  onConfirm,
  children,
  duration = 1200,
  tone = "default",
  size = "md",
  disabled = false,
  fullWidth = false,
  className = "",
}: HoldButtonProps) {
  const uid = useId();
  const [holding, setHolding] = useState(false);
  const [done, setDone] = useState(false);
  // How long the fill takes to drain: in proportion to how far it got
  const [drain, setDrain] = useState(240);
  const startedAt = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const confirm = useRef(onConfirm);
  useEffect(() => {
    confirm.current = onConfirm;
  });
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const start = () => {
    if (disabled || holding || done) return;
    startedAt.current = performance.now();
    setHolding(true);
    timer.current = setTimeout(() => {
      setHolding(false);
      setDone(true);
      confirm.current();
      timer.current = setTimeout(() => setDone(false), 1100);
    }, duration);
  };
  const stop = () => {
    if (!holding) return;
    if (timer.current) clearTimeout(timer.current);
    const got = Math.min(1, (performance.now() - startedAt.current) / duration);
    setDrain(Math.round(140 + got * 260));
    setHolding(false);
  };

  const danger = tone === "danger";
  const filled = holding || done;
  /* The fill and the label riding on it share one clip, so the words
     change colour exactly where the fill's edge passes them          */
  const clip = filled ? "inset(0 0% 0 0)" : "inset(0 100% 0 0)";
  const clipTransition = holding
    ? `clip-path ${duration}ms cubic-bezier(0.35, 0, 0.65, 1)`
    : done
      ? "none"
      : `clip-path ${drain}ms cubic-bezier(0.4, 0, 0.2, 1)`;

  const label = (
    <>
      {done ? (
        <svg aria-hidden width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
          <path className="animate-draw-check" strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      ) : null}
      {children}
    </>
  );

  return (
    <button
      type="button"
      disabled={disabled}
      aria-describedby={`${uid}-how`}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        start();
      }}
      onPointerUp={stop}
      onPointerCancel={stop}
      onLostPointerCapture={stop}
      onKeyDown={(e) => {
        if ((e.key === " " || e.key === "Enter") && !e.repeat) {
          e.preventDefault();
          start();
        }
      }}
      onKeyUp={(e) => (e.key === " " || e.key === "Enter") && stop()}
      onBlur={stop}
      onContextMenu={(e) => e.preventDefault()}
      className={[
        "group/hold relative inline-flex cursor-pointer touch-none select-none",
        holdSizes[size].shell,
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:pointer-events-none disabled:opacity-40",
        done ? "animate-hold-kick" : "",
        fullWidth ? "w-full" : "",
        className,
      ].join(" ")}
      style={{ background: "var(--bezel-inverse)", boxShadow: "var(--bezel-inverse-shadow)" }}
    >
      <span
        className={["relative flex w-full items-center justify-center overflow-hidden font-medium whitespace-nowrap", holdSizes[size].face].join(" ")}
        style={{
          background: "var(--face-inverse)",
          boxShadow: holding ? "var(--face-inverse-pressed)" : "var(--face-inverse-shadow)",
          // pressed in while held; it never grows past its bezel
          transform: holding ? "translateY(0.5px) scale(0.985)" : "none",
          transition: holding
            ? "transform 90ms ease-out, box-shadow 90ms ease-out"
            : "transform 380ms var(--ease-spring), box-shadow 220ms ease-out",
        }}
      >
        {/* At rest: light words on the dark face */}
        <span className="relative flex items-center gap-1.5 text-ink-inverse" style={{ textShadow: "var(--emboss-inverse-deep)" }}>
          {label}
        </span>
        {/* The fill: sweeps across while held, drains back when let go */}
        <span
          aria-hidden
          className={["absolute inset-0 flex items-center justify-center gap-1.5", holdSizes[size].face].join(" ")}
          style={{
            background: danger ? "var(--danger)" : "var(--face)",
            color: danger ? "#fff" : "var(--ink)",
            textShadow: danger ? "0 -1px 0 rgba(0,0,0,0.25)" : "var(--emboss)",
            boxShadow: danger ? "inset 0 1px 0 rgba(255,255,255,0.18)" : "inset 0 1px 0 rgba(255,255,255,0.9)",
            clipPath: clip,
            transition: clipTransition,
          }}
        >
          {label}
        </span>
      </span>
      <span id={`${uid}-how`} className="sr-only">
        press and hold to confirm
      </span>
    </button>
  );
}

/* ── Confirm dialog ───────────────────────────────────────────────── */

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  /** May return a promise: the dialog waits, with a spinner, then closes */
  onConfirm: () => void | Promise<unknown>;
  title: string;
  description?: string;
  children?: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "default" | "danger";
  /** Ask for a press-and-hold instead of a click; a number sets how long, in ms */
  hold?: boolean | number;
}

/* Are you sure? A Modal with the two answers already in place. For the
   ones that really can't be undone, `hold` makes the yes a HoldButton,
   so it can't be clicked through by accident.                      */
export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  children,
  confirmLabel = "confirm",
  cancelLabel = "cancel",
  tone = "default",
  hold = false,
}: ConfirmDialogProps) {
  const [busy, setBusy] = useState(false);

  const run = async () => {
    const result = onConfirm();
    if (result instanceof Promise) {
      setBusy(true);
      try {
        await result;
      } finally {
        setBusy(false);
      }
    }
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={() => !busy && onClose()}
      title={title}
      description={description}
      actions={
        <>
          <Button variant="secondary" size="sm" onClick={onClose} disabled={busy}>
            {cancelLabel}
          </Button>
          {hold ? (
            <HoldButton tone={tone} size="sm" duration={typeof hold === "number" ? hold : undefined} onConfirm={run} disabled={busy}>
              {busy ? <Spinner size="sm" label="working" /> : `hold to ${confirmLabel}`}
            </HoldButton>
          ) : (
            <Button variant="primary" size="sm" onClick={run} disabled={busy}>
              {busy ? <Spinner size="sm" label="working" /> : confirmLabel}
            </Button>
          )}
        </>
      }
    >
      {children}
    </Modal>
  );
}
