"use client";

import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Kanban } from "@/components/ui/Kanban";

const who = (name: string) => <Avatar name={name} size="sm" />;

export default function KanbanDemo() {
  return (
    <Kanban
      className="w-full"
      defaultColumns={[
        {
          id: "todo",
          title: "to do",
          cards: [
            { id: "c1", title: "invoice pdf export", description: "match the new letterhead.", footer: <><Badge>billing</Badge>{who("grace hopper")}</> },
            { id: "c2", title: "rate limit the public api", footer: <Badge variant="accent">urgent</Badge> },
          ],
        },
        {
          id: "doing",
          title: "in progress",
          cards: [{ id: "c3", title: "onboarding checklist", description: "five steps, skippable.", footer: who("ada lovelace") }],
        },
        {
          id: "done",
          title: "done",
          cards: [
            { id: "c4", title: "dark mode for emails" },
            { id: "c5", title: "move search to postgres", footer: who("alan turing") },
          ],
        },
      ]}
    />
  );
}
