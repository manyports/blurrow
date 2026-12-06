"use client";

import { useState } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { useToast } from "@/components/ui/Toast";

/* The opening's one object: a small, real moment from an app you might
   build. Fill in the field, pick a role, press the key, and the person
   joins the list. Every control on it is a part from the kit at its
   real size, and every one of them does something.                */

type Role = "viewer" | "editor" | "owner";

interface Member {
  name: string;
  email: string;
  role: Role;
  /** invited from here, still waiting to accept */
  pending?: boolean;
}

const people: Member[] = [
  { name: "mira okafor", email: "mira@example.com", role: "owner" },
  { name: "theo lindqvist", email: "theo@example.com", role: "editor" },
  { name: "ines duarte", email: "ines@example.com", role: "viewer" },
];

const roles = [
  { value: "viewer", label: "viewer" },
  { value: "editor", label: "editor" },
  { value: "owner", label: "owner" },
];

/* Enough to catch a typo; the real check is the email arriving */
const looksLikeEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);

/* Lettering pressed into the plate, the way a panel is labelled */
function Engraved({ children }: { children: React.ReactNode }) {
  return (
    <span className="text-[11px] font-medium tracking-[0.06em] text-ink-faint" style={{ textShadow: "var(--emboss-soft)" }}>
      {children}
    </span>
  );
}

export function Instrument() {
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("editor");
  const [error, setError] = useState<string | undefined>();
  const [members, setMembers] = useState<Member[]>(people);

  const invite = (e: React.FormEvent) => {
    e.preventDefault();
    const address = email.trim().toLowerCase();
    if (!address) return setError("type an email address first.");
    if (!looksLikeEmail(address)) return setError("that doesn't look like an email address.");
    if (members.some((m) => m.email === address)) return setError(`${address} already has access.`);

    // newest invite on top; the demo keeps the last two, so the card
    // never grows by more than two rows
    setMembers((list) => {
      const invited = list.filter((m) => m.pending).slice(0, 1);
      return [{ name: address, email: address, role, pending: true }, ...invited, ...people];
    });
    setEmail("");
    toast({ title: "invite sent", description: `${address} can join as ${role}.`, variant: "success" });
  };

  const revoke = (address: string) => setMembers((list) => list.filter((m) => m.email !== address));

  return (
    <div className="rounded-20 p-1.5 sm:p-2" style={{ background: "var(--card-bezel)", boxShadow: "var(--card-shadow)" }}>
      <div className="rounded-14 p-5 sm:rounded-12 sm:p-7" style={{ background: "var(--card)", boxShadow: "var(--card-face-shadow)" }}>
        <p className="text-[17px] font-medium tracking-[-0.015em] text-ink">invite people to atlas</p>
        <p className="mt-1 text-[13.5px] leading-[1.5] text-ink-muted">they get an email with a link that works for 7 days.</p>

        {/* field, select and key stand the same 46px, so the row reads as one line */}
        <form
          onSubmit={invite}
          noValidate
          className="mt-6 grid grid-cols-2 items-start gap-2.5 sm:grid-cols-[minmax(0,1fr)_132px_auto] [&_input]:h-[46px] [&_[role=combobox]]:h-[46px]"
        >
          <div className="col-span-2 sm:col-span-1">
            <Input
              type="email"
              aria-label="email address"
              placeholder="name@example.com"
              autoComplete="off"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError(undefined);
              }}
              error={error}
              fullWidth
            />
          </div>
          <Select options={roles} value={role} onChange={(v) => setRole(v as Role)} fullWidth />
          <Button type="submit" fullWidth>
            send invite
          </Button>
        </form>

        <div className="mt-8 flex items-baseline justify-between">
          <span className="text-[12.5px] font-medium text-ink-label">people with access</span>
          <span className="text-[12.5px] tabular-nums text-ink-faint">{members.length}</span>
        </div>

        <ul className="mt-2 flex flex-col">
          {members.map((m) => (
            <li
              key={m.email}
              className="flex min-h-[56px] items-center gap-3 py-2"
              style={m.pending ? { animation: "menu-item-in 320ms var(--ease-out-soft) both" } : undefined}
            >
              <Avatar name={m.name} size="md" />
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-[14px] text-ink">
                  {m.name}
                  {m.email === people[0].email && <span className="text-ink-faint"> (you)</span>}
                </span>
                <span className="truncate text-[12.5px] text-ink-muted">{m.pending ? `invited as ${m.role}` : m.email}</span>
              </div>
              {m.pending ? (
                /* the ghost key's padding hangs past the edge, so its word lines up with the roles above */
                <div className="-mr-4 flex shrink-0 items-center gap-1">
                  <Badge variant="muted">invited</Badge>
                  <Button variant="ghost" size="sm" onClick={() => revoke(m.email)} aria-label={`revoke the invite for ${m.email}`}>
                    revoke
                  </Button>
                </div>
              ) : (
                <span className="shrink-0 text-[13px] text-ink-body">{m.role}</span>
              )}
            </li>
          ))}
        </ul>

        <div className="mt-5">
          <Engraved>every control here is a blurrow component</Engraved>
        </div>
      </div>
    </div>
  );
}
