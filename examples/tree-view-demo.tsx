"use client";

import { TreeView } from "@/components/ui/TreeView";

const folder = (
  <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <path strokeLinejoin="round" d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
  </svg>
);
const file = (
  <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <path strokeLinejoin="round" d="M14 3H6a2 2 0 00-2 2v14a2 2 0 002 2h12a2 2 0 002-2V9zM14 3v6h6" />
  </svg>
);

export default function TreeViewDemo() {
  return (
    <div className="w-full max-w-xs">
      <TreeView
        label="project files"
        defaultExpanded={["src", "components"]}
        defaultSelected="button"
        items={[
          {
            id: "src",
            label: "src",
            icon: folder,
            children: [
              {
                id: "components",
                label: "components",
                icon: folder,
                children: [
                  { id: "button", label: "Button.tsx", icon: file, meta: "4 kb" },
                  { id: "input", label: "Input.tsx", icon: file, meta: "3 kb" },
                  { id: "modal", label: "Modal.tsx", icon: file, meta: "5 kb" },
                ],
              },
              { id: "lib", label: "lib", icon: folder, children: [{ id: "utils", label: "utils.ts", icon: file }] },
              { id: "app", label: "app.tsx", icon: file },
            ],
          },
          { id: "public", label: "public", icon: folder, children: [{ id: "logo", label: "logo.svg", icon: file }] },
          { id: "readme", label: "README.md", icon: file },
          { id: "env", label: ".env", icon: file, disabled: true },
        ]}
      />
    </div>
  );
}
