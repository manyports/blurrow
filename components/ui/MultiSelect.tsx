"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { FieldLabel, FieldMessage } from "./FieldMessage";
import { Portal } from "./Floating";
import { useFloatingPanel } from "./useFloatingPanel";

export interface MultiSelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface MultiSelectProps {
  options: MultiSelectOption[];
  value?: string[];
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
  placeholder?: string;
  label?: string;
  hint?: string;
  error?: string;
  /** Stop adding once this many are picked */
  max?: number;
  disabled?: boolean;
  fullWidth?: boolean;
  /** Name of the hidden inputs (one per pick) carrying the value in a form */
  name?: string;
  className?: string;
}

/* Several picks from a fixed list. Picks sit in the field as small raised
   chips; the list floats under it like Select's and stays open while you
   tick things off. Backspace in the field removes the last chip.     */
export function MultiSelect({
  options,
  value,
  defaultValue = [],
  onChange,
  placeholder = "select…",
  label,
  hint,
  error,
  max,
  disabled = false,
  fullWidth = false,
  name,
  className = "",
}: MultiSelectProps) {
  const uid = useId();
  const ref = useRef<HTMLDivElement>(null);
  const fieldRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [internal, setInternal] = useState<string[]>(value ?? defaultValue);
  const picked = value ?? internal;
  const [active, setActive] = useState(0);
  const { open, mounted, close, show, setFloating, panelStyle } = useFloatingPanel(ref, {
    matchWidth: true,
    onEscape: () => fieldRef.current?.focus(),
  });

  const full = max !== undefined && picked.length >= max;
  const set = (next: string[]) => {
    setInternal(next);
    onChange?.(next);
  };
  const toggle = (v: string) => {
    if (picked.includes(v)) set(picked.filter((p) => p !== v));
    else if (!full) set([...picked, v]);
  };

  useEffect(() => {
    if (!open) return;
    listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  const move = (from: number, dir: 1 | -1) => {
    for (let k = 1; k <= options.length; k++) {
      const i = (from + dir * k + options.length) % options.length;
      if (!options[i].disabled) return i;
    }
    return from;
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;
    if (e.key === "Backspace" && picked.length) {
      e.preventDefault();
      set(picked.slice(0, -1));
      return;
    }
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        setActive(Math.max(0, options.findIndex((o) => !o.disabled)));
        show();
      }
      return;
    }
    if (e.key === "ArrowDown") setActive((a) => move(a, 1));
    else if (e.key === "ArrowUp") setActive((a) => move(a, -1));
    else if (e.key === "Home") setActive(move(-1, 1));
    else if (e.key === "End") setActive(move(options.length, -1));
    else if (e.key === "Enter" || e.key === " ") {
      const o = options[active];
      if (o && !o.disabled) toggle(o.value);
    } else if (e.key === "Tab") {
      close();
      return;
    } else return;
    e.preventDefault();
  };

  const chosen = picked.map((v) => options.find((o) => o.value === v)).filter(Boolean) as MultiSelectOption[];

  return (
    <div className={["group/field flex flex-col gap-1.5", fullWidth ? "w-full" : "w-72", className].join(" ")}>
      {label && <FieldLabel id={`${uid}-label`}>{label}</FieldLabel>}
      <div ref={ref} className="relative">
        <div
          ref={fieldRef}
          role="combobox"
          tabIndex={disabled ? -1 : 0}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={open ? `${uid}-list` : undefined}
          aria-labelledby={label ? `${uid}-label` : undefined}
          aria-activedescendant={open ? `${uid}-opt-${active}` : undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? `${uid}-message` : undefined}
          aria-disabled={disabled || undefined}
          onClick={() => !disabled && (open ? close() : show())}
          onKeyDown={onKeyDown}
          data-open={open || undefined}
          data-invalid={error ? true : undefined}
          className={[
            "field group/select flex min-h-[46px] w-full cursor-pointer select-none flex-wrap items-center gap-1.5 rounded-12 py-2 pl-2.5 pr-10",
            disabled ? "pointer-events-none opacity-40" : "",
          ].join(" ")}
        >
          {chosen.length === 0 && <span className="px-1.5 text-[13.5px] text-ink-faint">{placeholder}</span>}
          {chosen.map((o) => (
            <span
              key={o.value}
              className="animate-chip-in inline-flex items-center gap-1 rounded-7 py-0.5 pl-2 pr-1 text-[12px] font-medium text-ink-label"
              style={{ background: "var(--face)", boxShadow: "var(--face-shadow)" }}
            >
              {o.label}
              <button
                type="button"
                tabIndex={-1}
                aria-label={`remove ${o.label}`}
                onClick={(e) => {
                  e.stopPropagation();
                  toggle(o.value);
                }}
                className="grid h-4 w-4 cursor-pointer place-items-center rounded-5 text-ink-faint transition-colors hover:bg-ink/[0.06] hover:text-ink"
              >
                <svg aria-hidden width="9" height="9" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </span>
          ))}
          <svg
            aria-hidden
            width="14"
            height="14"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
            className={[
              "absolute right-4 top-1/2 -mt-[7px] shrink-0 transition-[transform,color] duration-300 ease-[var(--ease-spring)]",
              open ? "rotate-180 text-ink" : "text-ink-faint group-hover/select:text-ink-label",
            ].join(" ")}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </div>

        {mounted && (
          <Portal>
            <div ref={setFloating} className="rounded-16 p-1.5" style={{ ...panelStyle, maxWidth: "min(420px, calc(100vw - 2rem))" }}>
              <div
                ref={listRef}
                id={`${uid}-list`}
                role="listbox"
                aria-multiselectable="true"
                aria-labelledby={label ? `${uid}-label` : undefined}
                className="scroll-thin flex max-h-72 flex-col gap-0.5 overflow-y-auto rounded-11 bg-panel-face p-1"
                style={{ boxShadow: "var(--panel-face-shadow)" }}
              >
                {options.map((o, i) => {
                  const on = picked.includes(o.value);
                  const off = o.disabled || (full && !on);
                  return (
                    <div
                      key={o.value}
                      id={`${uid}-opt-${i}`}
                      data-index={i}
                      role="option"
                      aria-selected={on}
                      aria-disabled={off || undefined}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => !off && toggle(o.value)}
                      onMouseMove={() => !o.disabled && setActive(i)}
                      className={[
                        "flex items-center gap-2.5 rounded-8 px-2.5 py-2 text-[13px] transition-colors duration-100",
                        off ? "cursor-not-allowed opacity-40" : "cursor-pointer",
                        on || i === active ? "text-ink" : "text-ink-body",
                        i === active && !off ? "bg-surface-active/80" : "",
                      ].join(" ")}
                      style={{ animation: `select-option-in 300ms var(--ease-out-soft) ${40 + Math.min(i, 8) * 22}ms both` }}
                    >
                      {/* A small checkbox: sunken when empty, the inverse key when ticked */}
                      <span
                        aria-hidden
                        className="grid h-4 w-4 shrink-0 place-items-center rounded-5 text-ink-inverse transition-[background,box-shadow] duration-150"
                        style={
                          on
                            ? { background: "var(--face-inverse)", boxShadow: "var(--face-inverse-shadow)" }
                            : { background: "var(--field)", boxShadow: "var(--field-shadow)" }
                        }
                      >
                        {on && (
                          <svg width="10" height="10" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24" className="animate-checkbox-in">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                          </svg>
                        )}
                      </span>
                      <span className="whitespace-nowrap">{o.label}</span>
                    </div>
                  );
                })}
              </div>
              {max !== undefined && (
                <p className="px-2.5 pb-0.5 pt-2 text-[11.5px] tabular-nums text-ink-muted">
                  {picked.length} of {max} picked
                </p>
              )}
            </div>
          </Portal>
        )}
      </div>
      <FieldMessage id={`${uid}-message`} error={error} hint={hint} />
      {name && picked.map((v) => <input key={v} type="hidden" name={name} value={v} />)}
    </div>
  );
}
