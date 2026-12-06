/* Where the "on this page" list isn't (it needs the wide sidebar), the
   page's sections as a row of keys under the title: plain links, so
   they work before any script, and a row you can swipe if it runs
   past the edge.                                                  */
export function JumpRow({ items, className = "" }: { items: { key: string; label: string }[]; className?: string }) {
  return (
    <nav aria-label="on this page" className={["-mx-4 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden", className].join(" ")}>
      <ul className="flex w-max items-center gap-2">
        <li className="pr-1 text-[12.5px] text-ink-faint">on this page</li>
        {items.map((i) => (
          <li key={i.key}>
            <a
              href={`#${i.key}`}
              className="flex h-9 items-center rounded-10 px-3 text-[13.5px] text-ink-body outline-none transition-colors pointer-coarse:h-11 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              style={{ background: "var(--panel-face)", boxShadow: "var(--tile-shadow)" }}
            >
              {i.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
