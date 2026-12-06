"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { categoryHue } from "@/lib/hues";
import { docsNav } from "./nav";
import { Swatch } from "./Swatch";

/* The page's own navigation, set straight on the page: quiet labels,
   each category's with its colour, and the current link raised as a
   thumb, the Tabs vocabulary.                                    */
export function DocsNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Docs" className="flex flex-col gap-6">
      {docsNav.map((section) => (
        <div key={section.title} className="flex flex-col gap-0.5">
          <p className="flex items-center gap-2 px-3 pb-1.5 text-[12px] font-medium text-ink-faint">
            {categoryHue[section.title] && <Swatch category={section.title} size={8} />}
            {section.title}
          </p>
          {section.links.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={[
                  "px-3 py-[7px] rounded-10 text-[13.5px] tracking-[-0.005em] transition-[color,background-color] duration-200",
                  "outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ink",
                  active
                    ? "font-medium text-ink"
                    : "text-ink-muted hover:text-ink hover:bg-ink/[0.035]",
                ].join(" ")}
                style={active ? { background: "var(--face)", boxShadow: "var(--thumb-shadow)" } : undefined}
              >
                {link.title}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}
