import { ScrollArea } from "@/components/ui/ScrollArea";

const people = [
  "ada lovelace", "alan turing", "barbara liskov", "claude shannon", "donald knuth", "edsger dijkstra",
  "frances allen", "grace hopper", "john backus", "katherine johnson", "ken thompson", "margaret hamilton",
  "radia perlman", "tim berners-lee",
];

export default function ScrollAreaDemo() {
  return (
    <div className="w-full max-w-xs rounded-18 p-1.5" style={{ background: "var(--panel-bezel)", boxShadow: "var(--panel-shadow)" }}>
      <div className="rounded-13 bg-panel-face" style={{ boxShadow: "var(--panel-face-shadow)" }}>
        <ScrollArea maxHeight={240} label="team members">
          <ul className="flex flex-col p-1.5">
            {people.map((p) => (
              <li key={p} className="rounded-8 px-3 py-2 text-[13px] text-ink-body hover:bg-surface-hover">
                {p}
              </li>
            ))}
          </ul>
        </ScrollArea>
      </div>
    </div>
  );
}
