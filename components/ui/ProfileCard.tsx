import React from "react";
import { Avatar } from "./Avatar";

interface ProfileCardProps {
  name: string;
  /** A line or two under the name: a role, a bio, a status */
  description?: string;
  avatarSrc?: string;
  /** Sits beside the name: a follow, message or invite button */
  action?: React.ReactNode;
  className?: string;
}

/* A person (or a team, or an account) on a card: an avatar resting on a
   sunken cover, the name beside whatever you can do with it.          */
export function ProfileCard({
  name,
  description,
  avatarSrc,
  action,
  className = "",
}: ProfileCardProps) {
  return (
    <div
      className={[
        "rim relative rounded-22 p-1.5",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={{ background: "var(--panel-bezel)", boxShadow: "var(--card-shadow)" }}
    >
      <div className="relative bg-panel-face rounded-17 overflow-hidden" style={{ boxShadow: "var(--panel-face-shadow)" }}>
        {/* Cover: a sunken well, so the avatar visibly sits on top of it */}
        <div
          aria-hidden
          className="h-20 relative overflow-hidden"
          style={{
            background: "var(--cover)",
            boxShadow: "var(--cover-shadow)",
          }}
        />
        <div className="px-6 pb-6">
          <div className="-mt-8 mb-4">
            <Avatar
              src={avatarSrc}
              name={name}
              size="lg"
              className="ring-[3.5px] ring-panel-face shadow-[var(--avatar-lift)]"
            />
          </div>
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <p className="text-[15px] font-semibold text-ink leading-snug truncate tracking-[-0.01em]">{name}</p>
              {description && (
                <p className="text-[13px] text-ink-muted leading-relaxed mt-1 line-clamp-2">{description}</p>
              )}
            </div>
            {action && <div className="shrink-0">{action}</div>}
          </div>
        </div>
      </div>
    </div>
  );
}
