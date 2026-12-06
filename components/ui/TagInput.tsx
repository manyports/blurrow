"use client";

import React, { useState, useRef, useEffect, useId } from "react";

interface TagInputProps {
  value?: string[];
  defaultValue?: string[];
  onChange?: (tags: string[]) => void;
  placeholder?: string;
  label?: string;
  hint?: string;
  maxTags?: number;
  fullWidth?: boolean;
  className?: string;
}

interface AnimatedTag {
  text: string;
  state: "entering" | "visible" | "exiting";
}

export function TagInput({
  value,
  defaultValue = [],
  onChange,
  placeholder = "add a tag…",
  label,
  hint,
  maxTags,
  fullWidth = false,
  className = "",
}: TagInputProps) {
  const [internal, setInternal] = useState<string[]>(defaultValue);
  const [input, setInput] = useState("");
  const [animTags, setAnimTags] = useState<AnimatedTag[]>(() =>
    (value ?? defaultValue).map((t) => ({ text: t, state: "visible" as const }))
  );
  const inputRef = useRef<HTMLInputElement>(null);
  const uid = useId();
  const prevValueRef = useRef<string[]>(value ?? defaultValue);

  const tags = value !== undefined ? value : internal;

  useEffect(() => {
    const prev = prevValueRef.current;
    const next = tags;

    const added = next.filter((t) => !prev.includes(t));
    const removed = prev.filter((t) => !next.includes(t));

    if (added.length === 0 && removed.length === 0) return;

    setAnimTags((current) => {
      const updated = current.map((at) =>
        removed.includes(at.text) ? { ...at, state: "exiting" as const } : at
      );
      added.forEach((t) => {
        if (!updated.find((at) => at.text === t)) {
          updated.push({ text: t, state: "entering" });
        }
      });
      return updated;
    });

    if (added.length > 0) {
      // Two frames: the new tag has to paint once at its start state, or
      // the browser has nothing to transition from and it just appears
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          setAnimTags((current) =>
            current.map((at) =>
              at.state === "entering" ? { ...at, state: "visible" } : at
            )
          );
        })
      );
    }

    if (removed.length > 0) {
      setTimeout(() => {
        setAnimTags((current) => current.filter((at) => at.state !== "exiting"));
      }, 180);
    }

    prevValueRef.current = next;
  }, [tags]);

  const update = (next: string[]) => {
    setInternal(next);
    onChange?.(next);
  };

  const addTag = (raw: string) => {
    const tag = raw.trim();
    if (!tag || tags.includes(tag)) return;
    if (maxTags && tags.length >= maxTags) return;
    update([...tags, tag]);
    setInput("");
  };

  const removeTag = (index: number) => {
    const tagText = tags[index];
    if (!tagText) return;
    setAnimTags((current) =>
      current.map((at) =>
        at.text === tagText ? { ...at, state: "exiting" as const } : at
      )
    );
    setTimeout(() => {
      update(tags.filter((_, i) => i !== index));
    }, 180);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag(input);
    }
    if (e.key === "Backspace" && !input && tags.length > 0) {
      removeTag(tags.length - 1);
    }
  };

  return (
    <div className={["flex flex-col gap-1.5", fullWidth ? "w-full" : ""].join(" ")}>
      {label && (
        <label htmlFor={`${uid}-input`} className="text-[12.5px] font-medium text-ink-label tracking-[-0.005em]">
          {label}
        </label>
      )}
      <div
        onClick={() => inputRef.current?.focus()}
        className={[
          "flex flex-wrap items-center gap-1.5 rounded-12 px-3 py-2.5",
          "transition-[box-shadow,background] duration-200 ease-out cursor-text",
          "[background:var(--field)] [box-shadow:var(--field-shadow)]",
          "hover:[background:var(--field-hover)] hover:[box-shadow:var(--field-shadow-hover)]",
          "focus-within:[background:var(--field-focus)] focus-within:[box-shadow:var(--field-shadow-focus)]",
          fullWidth ? "w-full" : "",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {animTags.map((at) => (
          <span
            key={at.text}
            className={[
              "inline-flex items-center gap-1 pl-2 pr-1 py-0.5 rounded-7 text-[11.5px] font-medium text-ink-label select-none",
              at.state === "entering" ? "opacity-0 scale-80" : "",
              at.state === "visible"
                ? "opacity-100 scale-100 [transition:opacity_160ms_ease-out,scale_300ms_var(--ease-spring)]"
                : "",
              at.state === "exiting"
                ? "opacity-0 scale-80 [transition:opacity_150ms_var(--ease-in-soft),scale_170ms_var(--ease-in-soft)]"
                : "",
            ].join(" ")}
            style={{
              /* Tags are small raised faces sitting in the sunken field */
              background: "var(--face)",
              boxShadow: "var(--face-shadow)",
            }}
          >
            {at.text}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                const idx = tags.indexOf(at.text);
                if (idx !== -1) removeTag(idx);
              }}
              aria-label={`Remove ${at.text}`}
              className="w-4 h-4 inline-flex items-center justify-center rounded-5 text-ink-faint hover:text-ink hover:bg-ink/[0.06] cursor-pointer transition-colors"
            >
              <svg width="8" height="8" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </span>
        ))}
        <input
          ref={inputRef}
          id={`${uid}-input`}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={() => { if (input) addTag(input); }}
          placeholder={tags.length === 0 ? placeholder : ""}
          aria-label={label ? undefined : placeholder}
          aria-describedby={hint ? `${uid}-hint` : undefined}
          className="flex-1 min-w-[80px] bg-transparent text-[13.5px] text-ink placeholder:text-ink-faint outline-none py-0.5"
        />
      </div>
      {hint && <p id={`${uid}-hint`} className="text-[11.5px] text-ink-muted mt-0.5">{hint}</p>}
    </div>
  );
}
