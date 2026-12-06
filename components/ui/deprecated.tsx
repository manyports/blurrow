import React from "react";
import { Button } from "./Button";
import { ProfileCard } from "./ProfileCard";
import { ScrollProgress } from "./ScrollProgress";

/* Names from 0.3.0 that have been renamed or retired. They keep working
   so an upgrade doesn't break anything, but they're out of the docs and
   will be removed in a future release.                               */

/** @deprecated Renamed to `ScrollProgress`. */
export const ReadingProgress = ScrollProgress;

interface AuthorCardProps {
  name: string;
  bio?: string;
  avatarSrc?: string;
  onFollow?: () => void;
  className?: string;
}

/** @deprecated Use `ProfileCard`: `bio` is now `description`, and `onFollow` is any `action`. */
export function AuthorCard({ name, bio, avatarSrc, onFollow, className }: AuthorCardProps) {
  return (
    <ProfileCard
      name={name}
      description={bio}
      avatarSrc={avatarSrc}
      className={className}
      action={
        onFollow && (
          <Button variant="primary" size="sm" onClick={onFollow}>
            follow
          </Button>
        )
      }
    />
  );
}

interface ReadingTimeProps {
  minutes: number;
  className?: string;
}

/** @deprecated Retired. Render the text yourself, e.g. with a `Badge`. */
export function ReadingTime({ minutes, className = "" }: ReadingTimeProps) {
  return (
    <span
      className={[
        "inline-flex items-center gap-1.5 text-[12px] font-medium text-ink-muted",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <svg
        width="13"
        height="13"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="text-ink-faint"
      >
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </svg>
      {minutes} min read
    </span>
  );
}
