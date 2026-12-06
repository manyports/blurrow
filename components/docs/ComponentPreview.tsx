"use client";

import { useSyncExternalStore } from "react";
import { Tabs } from "@/components/ui/Tabs";
import { CodeBlock } from "@/components/ui/CodeBlock";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { readCut, subscribeCut, writeCut, type Cut } from "@/lib/demoCut";

const cuts = [
  { value: "astana", label: "astana" },
  { value: "tokyo", label: "tokyo" },
];

interface ComponentPreviewProps {
  name: string;
  code: string;
  children: React.ReactNode;
  /** Taller stage for components that need room (cards, tables, carousels) */
  size?: "md" | "lg";
}

/* The stage is a panel like the code block beside it: a soft bezel
   holding a face. The face is the page's own grey, so components sit
   on it exactly as they would in an app. The part is shown in astana,
   the kit's default cut, unless the reader switches to tokyo; the
   stage itself is the site's, and keeps the site's cut.             */
export function ComponentPreview({ name, code, children, size = "md" }: ComponentPreviewProps) {
  const cut = useSyncExternalStore(subscribeCut, readCut, () => "astana" as Cut);

  return (
    <Tabs
      tabs={[
        {
          key: "preview",
          label: "preview",
          content: (
            <div
              className="rounded-20 p-1.5"
              style={{ background: "var(--stage-bezel)", boxShadow: "var(--stage-bezel-shadow)" }}
            >
              <div
                className={[
                  "relative rounded-15 flex items-center justify-center px-5 py-12 sm:px-10 text-[14px] text-ink",
                  size === "lg" ? "min-h-[420px]" : "min-h-[300px]",
                ].join(" ")}
                style={{
                  background: "var(--page)",
                  boxShadow: "var(--stage-shadow)",
                }}
              >
                <div role="group" aria-label="corners: astana or tokyo" className="absolute right-3 top-3 z-10">
                  <SegmentedControl size="sm" options={cuts} value={cut} onChange={(v) => writeCut(v as Cut)} />
                </div>
                <div data-variant={cut} className="contents">
                  {children}
                </div>
              </div>
            </div>
          ),
        },
        {
          key: "code",
          label: "code",
          content: <CodeBlock language="tsx" title={`${name}.tsx`} code={code} className="text-ink-soft" />,
        },
      ]}
    />
  );
}
