"use client";

import React, { useMemo, useRef, useState } from "react";

export interface TreeNode {
  id: string;
  label: string;
  icon?: React.ReactNode;
  /** A quieter note at the end of the row, like a count or size */
  meta?: React.ReactNode;
  children?: TreeNode[];
  disabled?: boolean;
}

interface TreeViewProps {
  items: TreeNode[];
  selected?: string | null;
  defaultSelected?: string | null;
  onSelect?: (id: string, node: TreeNode) => void;
  /** Branches open to begin with */
  defaultExpanded?: string[];
  expanded?: string[];
  onExpandedChange?: (expanded: string[]) => void;
  /** Read out for the tree */
  label?: string;
  className?: string;
}

/* How far each level steps in, and where a row's chevron sits within it:
   a guide drops from the chevron's centre to its last child.        */
const INDENT = 20;
const CHEVRON_X = 13;

interface Flat {
  node: TreeNode;
  level: number;
  parent: string | null;
}

/* Folders inside folders. Rows follow the ARIA tree pattern: up and down
   walk the visible rows, right opens a branch (or steps into it), left
   closes it (or steps out to its parent), enter and space pick a row.
   Branches fold open the same way Collapsible does.                 */
export function TreeView({
  items,
  selected,
  defaultSelected = null,
  onSelect,
  defaultExpanded = [],
  expanded,
  onExpandedChange,
  label,
  className = "",
}: TreeViewProps) {
  const [openInternal, setOpenInternal] = useState<string[]>(defaultExpanded);
  const open = expanded ?? openInternal;
  const [pickInternal, setPickInternal] = useState<string | null>(defaultSelected);
  const picked = selected !== undefined ? selected : pickInternal;
  const [focusId, setFocusId] = useState<string | null>(null);
  const rows = useRef<Record<string, HTMLDivElement | null>>({});

  const setOpen = (next: string[]) => {
    setOpenInternal(next);
    onExpandedChange?.(next);
  };
  const toggle = (id: string, to?: boolean) => {
    const isOpen = open.includes(id);
    const want = to ?? !isOpen;
    if (want === isOpen) return;
    setOpen(want ? [...open, id] : open.filter((x) => x !== id));
  };
  const pick = (n: TreeNode) => {
    if (n.disabled) return;
    setPickInternal(n.id);
    onSelect?.(n.id, n);
  };

  // The rows you can currently see, in order, for keyboard walking
  const visible = useMemo(() => {
    const out: Flat[] = [];
    const walk = (nodes: TreeNode[], level: number, parent: string | null) => {
      for (const node of nodes) {
        out.push({ node, level, parent });
        if (node.children?.length && open.includes(node.id)) walk(node.children, level + 1, node.id);
      }
    };
    walk(items, 1, null);
    return out;
  }, [items, open]);

  const tabStop = focusId ?? picked ?? visible[0]?.node.id;
  const focus = (id: string) => {
    setFocusId(id);
    rows.current[id]?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent, f: Flat) => {
    const i = visible.findIndex((v) => v.node.id === f.node.id);
    const branch = !!f.node.children?.length;
    const isOpen = open.includes(f.node.id);
    switch (e.key) {
      case "ArrowDown":
        if (visible[i + 1]) focus(visible[i + 1].node.id);
        break;
      case "ArrowUp":
        if (visible[i - 1]) focus(visible[i - 1].node.id);
        break;
      case "ArrowRight":
        if (branch && !isOpen) toggle(f.node.id, true);
        else if (branch) focus(f.node.children![0].id);
        break;
      case "ArrowLeft":
        if (branch && isOpen) toggle(f.node.id, false);
        else if (f.parent) focus(f.parent);
        break;
      case "Home":
        focus(visible[0].node.id);
        break;
      case "End":
        focus(visible[visible.length - 1].node.id);
        break;
      case "Enter":
      case " ":
        pick(f.node);
        if (branch && e.key === "Enter") toggle(f.node.id);
        break;
      default:
        return;
    }
    e.preventDefault();
  };

  const renderLevel = (nodes: TreeNode[], level: number, parent: string | null): React.ReactNode =>
    nodes.map((node) => {
      const branch = !!node.children?.length;
      const isOpen = branch && open.includes(node.id);
      const isPicked = picked === node.id;
      const f: Flat = { node, level, parent };
      return (
        <div key={node.id} role="none">
          <div
            ref={(el) => {
              rows.current[node.id] = el;
            }}
            role="treeitem"
            aria-level={level}
            aria-expanded={branch ? isOpen : undefined}
            aria-selected={isPicked}
            aria-disabled={node.disabled || undefined}
            tabIndex={node.id === tabStop ? 0 : -1}
            onFocus={() => setFocusId(node.id)}
            onKeyDown={(e) => onKeyDown(e, f)}
            onClick={() => {
              pick(node);
              if (branch) toggle(node.id);
            }}
            className={[
              "group/row relative flex h-8 items-center gap-1.5 rounded-8 pl-[5px] pr-2.5 text-[13px] outline-none",
              "transition-[background,color,box-shadow] duration-150",
              "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ink",
              node.disabled ? "cursor-not-allowed opacity-40" : "cursor-pointer",
              isPicked ? "font-medium text-ink" : "text-ink-body hover:bg-surface-hover hover:text-ink",
            ].join(" ")}
            style={{
              // the row itself steps in, so its highlight never covers the guides to its left
              marginLeft: (level - 1) * INDENT,
              ...(isPicked ? { background: "var(--face)", boxShadow: "var(--thumb-shadow)" } : null),
            }}
          >
            {/* Leaves get an empty slot so labels line up with their folders' */}
            <span aria-hidden className="grid h-4 w-4 shrink-0 place-items-center text-ink-faint">
              {branch && (
                <svg
                  width="10"
                  height="10"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.75"
                  viewBox="0 0 24 24"
                  style={{ transform: isOpen ? "rotate(90deg)" : "none", transition: "transform 280ms var(--ease-spring)" }}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              )}
            </span>
            {node.icon && (
              <span aria-hidden className={["shrink-0", isPicked ? "text-ink" : "text-ink-muted"].join(" ")}>
                {node.icon}
              </span>
            )}
            <span className="min-w-0 flex-1 truncate">{node.label}</span>
            {node.meta && <span className="shrink-0 text-[11.5px] tabular-nums text-ink-faint">{node.meta}</span>}
          </div>

          {branch && (
            <div
              role="group"
              inert={!isOpen}
              style={{
                display: "grid",
                gridTemplateRows: isOpen ? "1fr" : "0fr",
                transition: isOpen ? "grid-template-rows 320ms var(--ease-out-soft)" : "grid-template-rows 240ms var(--ease-glide)",
              }}
            >
              <div className="relative overflow-hidden">
                {/* An indent guide pressed into the face */}
                <span
                  aria-hidden
                  className="absolute bottom-2 top-0.5 w-px rounded-full"
                  style={{ left: (level - 1) * INDENT + CHEVRON_X, background: "var(--divider)" }}
                />
                <div
                  className="flex flex-col gap-px pt-px"
                  style={{
                    opacity: isOpen ? 1 : 0,
                    transition: isOpen ? "opacity 220ms ease-out 40ms" : "opacity 100ms var(--ease-in-soft)",
                  }}
                >
                  {renderLevel(node.children!, level + 1, node.id)}
                </div>
              </div>
            </div>
          )}
        </div>
      );
    });

  return (
    <div role="tree" aria-label={label} className={["flex flex-col gap-px", className].join(" ")}>
      {renderLevel(items, 1, null)}
    </div>
  );
}
