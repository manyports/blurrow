"use client";

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { LAYER, Portal } from "./Floating";

export interface KanbanCard {
  id: string;
  title: string;
  description?: string;
  /** A badge, an avatar, a due date: anything for the card's foot */
  footer?: React.ReactNode;
}

export interface KanbanColumn {
  id: string;
  title: string;
  cards: KanbanCard[];
}

interface KanbanProps {
  columns?: KanbanColumn[];
  defaultColumns?: KanbanColumn[];
  onChange?: (columns: KanbanColumn[]) => void;
  /** Draw a card yourself; the default is a title, a line of detail and a footer */
  renderCard?: (card: KanbanCard) => React.ReactNode;
  className?: string;
}

interface Drag {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  offX: number;
  offY: number;
}

/* Move a card to `index` in column `to`, counted without the card itself */
function moveCard(cols: KanbanColumn[], id: string, to: string, index: number) {
  let card: KanbanCard | undefined;
  const without = cols.map((c) => {
    const i = c.cards.findIndex((k) => k.id === id);
    if (i < 0) return c;
    card = c.cards[i];
    return { ...c, cards: c.cards.filter((k) => k.id !== id) };
  });
  if (!card) return cols;
  return without.map((c) => (c.id === to ? { ...c, cards: [...c.cards.slice(0, index), card!, ...c.cards.slice(index)] } : c));
}

function locate(cols: KanbanColumn[], id: string) {
  for (let ci = 0; ci < cols.length; ci++) {
    const i = cols[ci].cards.findIndex((k) => k.id === id);
    if (i >= 0) return { ci, i };
  }
  return null;
}

/* Columns set into the page, cards raised out of them. Pick a card up and
   it lifts and tilts in your hand while a slot opens where it'll land;
   let go and it settles in, as the cards around it slide out of its way.
   On a keyboard: space picks up, arrows move, space drops, escape puts
   it back.                                                          */
export function Kanban({ columns, defaultColumns = [], onChange, renderCard, className = "" }: KanbanProps) {
  const [internal, setInternal] = useState<KanbanColumn[]>(columns ?? defaultColumns);
  const cols = columns ?? internal;
  const [drag, setDrag] = useState<Drag | null>(null);
  const [target, setTarget] = useState<{ col: string; index: number } | null>(null);
  const [settle, setSettle] = useState<{ x: number; y: number } | null>(null);
  const [grabbed, setGrabbed] = useState<{ id: string; before: KanbanColumn[] } | null>(null);
  const [announce, setAnnounce] = useState("");

  const lists = useRef<Record<string, HTMLDivElement | null>>({});
  const cards = useRef<Record<string, HTMLDivElement | null>>({});
  const slot = useRef<HTMLDivElement | null>(null);
  const pending = useRef<{ id: string; sx: number; sy: number; offX: number; offY: number; w: number; h: number } | null>(null);
  const latest = useRef({ cols, target, drag });
  useEffect(() => {
    latest.current = { cols, target, drag };
  });

  const commit = (next: KanbanColumn[]) => {
    setInternal(next);
    onChange?.(next);
  };

  /* ── Slide-aside: every card that changes place glides from where it
     was. Positions come from layout (offsetTop), not from the screen, so
     a glide already running never confuses the next one.             */
  const prev = useRef<Record<string, { x: number; y: number }>>({});
  useLayoutEffect(() => {
    const next: Record<string, { x: number; y: number }> = {};
    for (const col of cols) {
      const list = lists.current[col.id];
      if (!list) continue;
      const r = list.getBoundingClientRect();
      for (const c of col.cards) {
        const el = cards.current[c.id];
        if (!el || !el.isConnected) continue;
        const p = { x: r.left + el.offsetLeft, y: r.top + el.offsetTop };
        next[c.id] = p;
        const was = prev.current[c.id];
        if (!was || (was.x === p.x && was.y === p.y)) continue;
        el.style.transition = "none";
        el.style.transform = `translate(${was.x - p.x}px, ${was.y - p.y}px)`;
        void el.offsetHeight;
        el.style.transition = "transform 280ms var(--ease-out-soft)";
        el.style.transform = "";
      }
    }
    prev.current = next;
  });

  /* ── Pointer drag ────────────────────────────────────────────────── */
  const aim = (x: number, y: number, id: string) => {
    const { cols } = latest.current;
    // The column under the pointer, or the nearest one beside it
    let best: { col: KanbanColumn; d: number } | null = null;
    for (const col of cols) {
      const r = lists.current[col.id]?.getBoundingClientRect();
      if (!r) continue;
      const d = x < r.left ? r.left - x : x > r.right ? x - r.right : 0;
      if (!best || d < best.d) best = { col, d };
    }
    if (!best) return;
    const list = lists.current[best.col.id]!;
    const top = list.getBoundingClientRect().top;
    let index = 0;
    for (const c of best.col.cards) {
      if (c.id === id) continue;
      const el = cards.current[c.id];
      if (el && top + el.offsetTop + el.offsetHeight / 2 < y) index++;
    }
    setTarget((t) => (t && t.col === best!.col.id && t.index === index ? t : { col: best!.col.id, index }));
  };

  const onCardPointerDown = (e: React.PointerEvent<HTMLDivElement>, id: string) => {
    if (e.button !== 0 || grabbed || settle) return;
    const r = e.currentTarget.getBoundingClientRect();
    pending.current = { id, sx: e.clientX, sy: e.clientY, offX: e.clientX - r.left, offY: e.clientY - r.top, w: r.width, h: r.height };
  };

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const p = pending.current;
      if (!p) return;
      const d = latest.current.drag;
      if (!d) {
        // A few pixels of travel before it counts, so a click stays a click
        if (Math.hypot(e.clientX - p.sx, e.clientY - p.sy) < 5) return;
        delete prev.current[p.id];
        document.body.style.userSelect = "none";
      }
      e.preventDefault();
      setDrag({ id: p.id, x: e.clientX, y: e.clientY, w: p.w, h: p.h, offX: p.offX, offY: p.offY });
      aim(e.clientX, e.clientY, p.id);
    };
    const onUp = () => {
      const p = pending.current;
      pending.current = null;
      document.body.style.userSelect = "";
      const { drag: d, target: t } = latest.current;
      if (!p || !d || !t) {
        setDrag(null);
        setTarget(null);
        return;
      }
      // Glide the lifted card into its slot, then put it there for real
      const r = slot.current?.getBoundingClientRect();
      setSettle(r ? { x: r.left, y: r.top } : { x: d.x - d.offX, y: d.y - d.offY });
      window.setTimeout(() => {
        commit(moveCard(latest.current.cols, d.id, t.col, t.index));
        setDrag(null);
        setTarget(null);
        setSettle(null);
      }, 220);
    };
    window.addEventListener("pointermove", onMove, { passive: false });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
    // aim and commit only read refs and stable setters
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ── Keyboard ────────────────────────────────────────────────────── */
  const focusCard = (id: string) => requestAnimationFrame(() => cards.current[id]?.focus());

  const onCardKeyDown = (e: React.KeyboardEvent, card: KanbanCard) => {
    const at = locate(cols, card.id);
    if (!at) return;
    const col = cols[at.ci];
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      if (grabbed?.id === card.id) {
        setGrabbed(null);
        setAnnounce(`${card.title} dropped in ${col.title}, position ${at.i + 1}.`);
      } else {
        setGrabbed({ id: card.id, before: cols });
        setAnnounce(`picked up ${card.title}. arrow keys move it, space drops it, escape cancels.`);
      }
      return;
    }
    if (e.key === "Escape" && grabbed?.id === card.id) {
      e.preventDefault();
      commit(grabbed.before);
      setGrabbed(null);
      setAnnounce(`${card.title} put back.`);
      focusCard(card.id);
      return;
    }
    const moves: Record<string, [number, number]> = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
    if (!(e.key in moves)) return;
    e.preventDefault();
    const [dc, di] = moves[e.key];
    if (grabbed?.id !== card.id) {
      // Not holding anything: arrows walk between cards
      const ci = Math.max(0, Math.min(cols.length - 1, at.ci + dc));
      const list = cols[ci].cards;
      const next = list[Math.max(0, Math.min(list.length - 1, dc ? at.i : at.i + di))];
      if (next) focusCard(next.id);
      return;
    }
    const ci = at.ci + dc;
    if (ci < 0 || ci >= cols.length) return;
    const size = cols[ci].cards.length - (dc ? 0 : 1);
    const index = Math.max(0, Math.min(size, dc ? at.i : at.i + di));
    commit(moveCard(cols, card.id, cols[ci].id, index));
    setAnnounce(`${cols[ci].title}, position ${index + 1}.`);
    focusCard(card.id);
  };

  const dragged = drag ? locate(cols, drag.id) : null;
  const draggedCard = dragged ? cols[dragged.ci].cards[dragged.i] : null;

  const face = (card: KanbanCard) =>
    renderCard ? (
      renderCard(card)
    ) : (
      <div className="flex flex-col gap-1">
        <p className="text-[13px] font-medium leading-snug text-ink">{card.title}</p>
        {card.description && <p className="text-[12px] leading-relaxed text-ink-muted">{card.description}</p>}
        {card.footer && <div className="mt-1.5 flex items-center gap-2">{card.footer}</div>}
      </div>
    );

  return (
    <div className={["flex gap-3 overflow-x-auto pb-1 scroll-thin", className].join(" ")}>
      {cols.map((col) => {
        const shown = col.cards.filter((c) => c.id !== drag?.id);
        const slotAt = target?.col === col.id ? target.index : -1;
        return (
          <section
            key={col.id}
            aria-label={col.title}
            className="flex min-w-[14rem] flex-1 basis-0 flex-col rounded-18 p-2"
            style={{ background: "var(--well)", boxShadow: "var(--well-shadow)" }}
          >
            <header className="flex items-center justify-between px-2 pb-2 pt-1">
              <h3 className="text-[12.5px] font-semibold tracking-[-0.005em] text-ink-label">{col.title}</h3>
              <span className="text-[11.5px] tabular-nums text-ink-faint">{col.cards.length}</span>
            </header>
            <div
              ref={(el) => {
                lists.current[col.id] = el;
              }}
              role="list"
              className="relative flex min-h-16 flex-1 flex-col gap-2"
            >
              {shown.map((card, i) => (
                <React.Fragment key={card.id}>
                  {slotAt === i && <Slot ref={slot} h={drag!.h} />}
                  <div
                    ref={(el) => {
                      cards.current[card.id] = el;
                    }}
                    role="listitem"
                    tabIndex={0}
                    aria-roledescription="draggable card"
                    aria-pressed={grabbed?.id === card.id ? true : undefined}
                    onPointerDown={(e) => onCardPointerDown(e, card.id)}
                    onKeyDown={(e) => onCardKeyDown(e, card)}
                    className={[
                      "touch-none select-none rounded-12 p-3 outline-none",
                      "cursor-grab focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
                    ].join(" ")}
                    style={{
                      background: "var(--face)",
                      boxShadow: grabbed?.id === card.id ? "var(--face-float-shadow)" : "var(--face-shadow)",
                      scale: grabbed?.id === card.id ? "1.03" : undefined,
                      rotate: grabbed?.id === card.id ? "-1.5deg" : undefined,
                      transition: "box-shadow 200ms ease-out, scale 260ms var(--ease-spring), rotate 260ms var(--ease-spring)",
                    }}
                  >
                    {face(card)}
                  </div>
                </React.Fragment>
              ))}
              {slotAt >= shown.length && <Slot ref={slot} h={drag!.h} />}
            </div>
          </section>
        );
      })}

      {/* The card in your hand */}
      {drag && draggedCard && (
        <Portal>
          <div
            aria-hidden
            className="pointer-events-none fixed left-0 top-0 rounded-12 p-3"
            style={{
              zIndex: LAYER.floating,
              width: drag.w,
              background: "var(--face)",
              boxShadow: settle ? "var(--face-shadow)" : "var(--face-float-shadow)",
              transform: settle
                ? `translate(${settle.x}px, ${settle.y}px)`
                : `translate(${drag.x - drag.offX}px, ${drag.y - drag.offY}px) rotate(2.5deg) scale(1.04)`,
              transition: settle ? "transform 220ms var(--ease-out-soft), box-shadow 220ms ease-out" : "none",
              animation: settle ? undefined : "kanban-lift 200ms var(--ease-spring) both",
            }}
          >
            {face(draggedCard)}
          </div>
        </Portal>
      )}

      <p aria-live="assertive" className="sr-only">
        {announce}
      </p>
    </div>
  );
}

/* Where the card will land: a groove the size of the card */
const Slot = React.forwardRef<HTMLDivElement, { h: number }>(function Slot({ h }, ref) {
  return (
    <div
      ref={ref}
      aria-hidden
      className="animate-kanban-slot shrink-0 rounded-12"
      style={{ height: h, background: "var(--track)", boxShadow: "var(--track-shadow)" }}
    />
  );
});
