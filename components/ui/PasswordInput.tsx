"use client";

import React, { useId, useState } from "react";
import { FieldKey, FieldLabel, FieldMessage } from "./FieldMessage";

interface PasswordInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: string;
  hint?: string;
  error?: string;
  /** Show a four-step strength meter under the field while typing */
  showStrength?: boolean;
  /** Your own scoring, 0 (none) to 4 (strong), if the default rule doesn't fit */
  scoreStrength?: (password: string) => number;
  fullWidth?: boolean;
}

/* A rough rule, not a security check: length counts most, and mixing
   cases, digits and symbols each earn a little.                   */
export function passwordStrength(pw: string) {
  if (!pw) return 0;
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((r) => r.test(pw)).length;
  if (kinds >= 2) score++;
  if (kinds >= 3 && pw.length >= 10) score++;
  return Math.max(1, Math.min(4, score));
}

const STEPS = [
  { word: "", color: "var(--track)" },
  { word: "weak", color: "var(--danger)" },
  { word: "fair", color: "var(--warning)" },
  { word: "good", color: "var(--success-soft)" },
  { word: "strong", color: "var(--success)" },
];

/* A sunken field with a small raised key to show what you typed. The key
   keeps focus in the field, so revealing never interrupts typing.   */
export function PasswordInput({
  label,
  hint,
  error,
  showStrength = false,
  scoreStrength = passwordStrength,
  fullWidth = false,
  className = "",
  id,
  value,
  defaultValue,
  onChange,
  ...rest
}: PasswordInputProps) {
  const uid = useId();
  const inputId = id ?? `${uid}-input`;
  const [visible, setVisible] = useState(false);
  const [internal, setInternal] = useState(String(defaultValue ?? ""));
  const text = value !== undefined ? String(value) : internal;
  const score = showStrength ? scoreStrength(text) : 0;
  const messageId = error || hint ? `${uid}-message` : undefined;
  const strengthId = showStrength ? `${uid}-strength` : undefined;

  return (
    <div className={["group/field flex flex-col gap-1.5", fullWidth ? "w-full" : ""].join(" ")}>
      {label && <FieldLabel htmlFor={inputId}>{label}</FieldLabel>}
      <div className="relative">
        <input
          id={inputId}
          type={visible ? "text" : "password"}
          autoComplete="current-password"
          spellCheck={false}
          value={value}
          defaultValue={value === undefined ? defaultValue : undefined}
          onChange={(e) => {
            setInternal(e.target.value);
            onChange?.(e);
          }}
          aria-invalid={error ? true : undefined}
          aria-describedby={[messageId, strengthId].filter(Boolean).join(" ") || undefined}
          className={[
            "field relative z-10 w-full rounded-12 py-3 pl-4 pr-12 text-[13.5px] text-ink caret-ink",
            "placeholder:text-ink-faint disabled:cursor-not-allowed disabled:opacity-40",
            // Dots and letters take different widths; keep the caret steady when toggling
            visible ? "tracking-normal" : "tracking-[0.12em]",
            className,
          ].join(" ")}
          {...rest}
        />
        <span className="absolute right-2 top-1/2 z-20 -translate-y-1/2">
          <FieldKey label={visible ? "hide password" : "show password"} focusable={false} onClick={() => setVisible((v) => !v)}>
            {visible ? (
              <>
                <path d="M3 3l18 18" />
                <path d="M10.6 5.1A10 10 0 0112 5c5 0 9 4.5 10 7a13 13 0 01-3 4.2M6.6 6.6A13 13 0 002 12c1 2.5 5 7 10 7a9.8 9.8 0 005.4-1.6" />
                <path d="M9.9 9.9a3 3 0 004.2 4.2" />
              </>
            ) : (
              <>
                <path d="M2 12c1-2.5 5-7 10-7s9 4.5 10 7c-1 2.5-5 7-10 7S3 14.5 2 12z" />
                <circle cx="12" cy="12" r="3" />
              </>
            )}
          </FieldKey>
        </span>
      </div>

      {showStrength && (
        <div className="mt-0.5 flex items-center gap-3">
          <div aria-hidden className="grid flex-1 grid-cols-4 gap-1">
            {[1, 2, 3, 4].map((n) => (
              <span key={n} className="h-1.5 overflow-hidden rounded-full p-px" style={{ background: "var(--well)", boxShadow: "var(--well-shadow)" }}>
                <span
                  className="block h-full rounded-full"
                  style={{
                    background: STEPS[score].color,
                    transform: `scaleX(${score >= n ? 1 : 0})`,
                    transformOrigin: "left",
                    // Each step lights a beat after the one before it
                    transition: `transform 320ms var(--ease-out-soft) ${(n - 1) * 40}ms, background-color 200ms ease-out`,
                  }}
                />
              </span>
            ))}
          </div>
          <span id={strengthId} aria-live="polite" className="w-12 text-right text-[11.5px] font-medium text-ink-muted">
            {STEPS[score].word}
          </span>
        </div>
      )}

      <FieldMessage id={messageId} error={error} hint={hint} />
    </div>
  );
}
