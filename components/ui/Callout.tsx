import React from "react";

type CalloutVariant = "note" | "tip" | "warning" | "danger";

interface CalloutProps {
  variant?: CalloutVariant;
  title?: string;
  children: React.ReactNode;
  /** Replace the variant's icon */
  icon?: React.ReactNode;
  className?: string;
}

const ICONS: Record<CalloutVariant, React.ReactNode> = {
  note: <path strokeLinecap="round" strokeLinejoin="round" d="M12 16v-4m0-4h.01M22 12a10 10 0 11-20 0 10 10 0 0120 0z" />,
  tip: <path strokeLinecap="round" strokeLinejoin="round" d="M9 18h6m-5 3h4M12 3a6 6 0 00-3.6 10.8c.6.5 1 1.2 1 2V16h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0012 3z" />,
  warning: <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />,
  danger: <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M8.5 2h7L22 8.5v7L15.5 22h-7L2 15.5v-7z" />,
};

/* Tiles share Alert's and Toast's lit gradients, so a status reads the
   same wherever it turns up                                         */
const TILES: Record<CalloutVariant, { tile: string; ink: string; label: string }> = {
  note: { tile: "var(--face-inverse)", ink: "text-ink-inverse", label: "note" },
  tip: { tile: "var(--tile-success)", ink: "text-white", label: "tip" },
  warning: { tile: "var(--tile-warning)", ink: "text-white", label: "warning" },
  danger: { tile: "var(--tile-error)", ink: "text-white", label: "important" },
};

/* A note set into the content: a sunken well rather than Alert's raised
   panel, because it belongs to the page instead of interrupting it.
   Use it for tips, caveats and warnings inside settings, forms, docs. */
export function Callout({ variant = "note", title, children, icon, className = "" }: CalloutProps) {
  const t = TILES[variant];
  return (
    <aside
      aria-label={title ? undefined : t.label}
      className={["flex items-start gap-3 rounded-14 p-3.5 pr-4", className].join(" ")}
      style={{ background: "var(--well)", boxShadow: "var(--well-shadow)" }}
    >
      <span
        aria-hidden
        className={["grid h-6 w-6 shrink-0 place-items-center rounded-7", t.ink].join(" ")}
        style={{ background: t.tile, boxShadow: "var(--tile-status-shadow)" }}
      >
        <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          {icon ?? ICONS[variant]}
        </svg>
      </span>
      <div className="min-w-0 flex-1 pt-[3px] text-[13px] leading-relaxed text-ink-body">
        {title && <p className="mb-0.5 font-semibold leading-snug tracking-[-0.01em] text-ink">{title}</p>}
        {children}
      </div>
    </aside>
  );
}
