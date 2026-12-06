"use client";

import React, { useId, useState } from "react";

interface CollapsibleProps {
  /** The always-visible row you click to open and close it */
  title: React.ReactNode;
  /** A quieter line beside the title, like a count */
  meta?: React.ReactNode;
  children: React.ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Sit in a raised panel instead of straight on the page */
  framed?: boolean;
  className?: string;
}

/* One section that folds away: "advanced settings", "show 12 more".
   For a list of sections that open one at a time, use Accordion.    */
export function Collapsible({
  title,
  meta,
  children,
  open,
  defaultOpen = false,
  onOpenChange,
  framed = false,
  className = "",
}: CollapsibleProps) {
  const uid = useId();
  const [internal, setInternal] = useState(defaultOpen);
  const isOpen = open ?? internal;
  const toggle = () => {
    setInternal(!isOpen);
    onOpenChange?.(!isOpen);
  };

  const body = (
    <>
      <button
        type="button"
        id={`${uid}-trigger`}
        aria-expanded={isOpen}
        aria-controls={`${uid}-panel`}
        onClick={toggle}
        className={[
          "group/col flex w-full cursor-pointer items-center gap-3 text-left",
          framed ? "rounded-13 px-4 py-3.5" : "rounded-10 px-1 py-2",
          "transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
        ].join(" ")}
      >
        {/* A chevron that turns to point at what it opens */}
        <span
          aria-hidden
          className="grid h-6 w-6 shrink-0 place-items-center rounded-7 text-ink-muted transition-colors group-hover/col:text-ink"
          style={{ background: "var(--face)", boxShadow: "var(--face-shadow)" }}
        >
          <svg
            width="11"
            height="11"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            viewBox="0 0 24 24"
            style={{ transform: isOpen ? "rotate(90deg)" : "none", transition: "transform 300ms var(--ease-spring)" }}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </span>
        <span className="flex-1 text-[13.5px] font-medium text-ink">{title}</span>
        {meta && <span className="text-[12px] tabular-nums text-ink-muted">{meta}</span>}
      </button>

      <div
        id={`${uid}-panel`}
        role="region"
        aria-labelledby={`${uid}-trigger`}
        inert={!isOpen}
        style={{
          display: "grid",
          gridTemplateRows: isOpen ? "1fr" : "0fr",
          transition: isOpen ? "grid-template-rows 360ms var(--ease-out-soft)" : "grid-template-rows 280ms var(--ease-glide)",
        }}
      >
        <div className="overflow-hidden">
          <div
            className={["text-[13px] leading-relaxed text-ink-body", framed ? "px-4 pb-4 pl-[52px]" : "pb-3 pl-10 pr-1 pt-1"].join(" ")}
            style={{
              opacity: isOpen ? 1 : 0,
              transform: isOpen ? "none" : "translateY(-4px)",
              transition: isOpen
                ? "opacity 260ms ease-out 60ms, transform 360ms var(--ease-out-soft)"
                : "opacity 120ms var(--ease-in-soft), transform 200ms var(--ease-in-soft)",
            }}
          >
            {children}
          </div>
        </div>
      </div>
    </>
  );

  if (!framed) return <div className={className}>{body}</div>;
  return (
    <div className={["rounded-18 p-1.5", className].join(" ")} style={{ background: "var(--panel-bezel)", boxShadow: "var(--panel-shadow)" }}>
      <div className="rounded-13 bg-panel-face" style={{ boxShadow: "var(--panel-face-shadow)" }}>
        {body}
      </div>
    </div>
  );
}
