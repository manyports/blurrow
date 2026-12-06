"use client";

import { useState } from "react";
import { initCommand, repo } from "@/lib/site";

/* ── Questions ──────────────────────────────────────────────────────
   The things people ask before they install it, answered with what's
   true today, in the same numbered list as how it's made: one open at
   a time, words only.                                             */

function Code({ children }: { children: React.ReactNode }) {
  return <code className="rounded-5 bg-ink/[0.06] px-1 py-px font-mono text-[0.9em] text-ink">{children}</code>;
}

const questions: { q: string; a: React.ReactNode }[] = [
  {
    q: "do i have to install a package?",
    a: (
      <>
        no. <Code>{initCommand}</Code> installs it and sets your project up, but if you&apos;d rather own the code,{" "}
        <Code>add</Code> copies just the parts you name into your repo, plus anything they lean on. <Code>diff</Code>{" "}
        shows what you&apos;ve changed since.
      </>
    ),
  },
  {
    q: "what does it need?",
    a: "react 19 and tailwind css v4. that's all: the package has no runtime dependencies of its own.",
  },
  {
    q: "does it work with server components?",
    a: "yes. the interactive parts are marked \"use client\", and the static ones, like badges, avatars and skeletons, render on the server and send no javascript.",
  },
  {
    q: "is there a dark mode?",
    a: (
      <>
        yes. put <Code>data-theme=&quot;dark&quot;</Code> on <Code>&lt;html&gt;</Code>, or on any part of the page, and every
        material swaps for a darker one under the same lamp. <Code>&quot;system&quot;</Code> follows the os.
      </>
    ),
  },
  {
    q: "can i change how it looks?",
    a: "every material is a css variable in one stylesheet: the faces, bezels, wells and inks. change one and every part made of it follows. if you copied the source, the files are yours to bend however you like.",
  },
  {
    q: "can people use it with a keyboard or a screen reader?",
    a: "every interactive part takes the keyboard and carries the roles for what it is: the knob is a slider, the rating is a radio group, the tree view is a tree. dialogs hold focus while they're open, and the motion stops when your system asks for less.",
  },
  {
    q: "is it free?",
    a: "yes, mit licensed, for anything you build. i make it on my own, so issues and pull requests genuinely help.",
  },
];

export function Faq() {
  const [open, setOpen] = useState(0);

  return (
    <div className="grid grid-cols-1 gap-10 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-10 lg:gap-14">
      <div className="flex flex-col gap-5 md:sticky md:top-24 md:self-start lg:top-28">
        <p className="text-[13px] font-medium text-ink-muted">questions</p>
        <h2 className="text-[clamp(36px,5vw,64px)] font-medium leading-[1] tracking-[-0.05em] text-ink text-balance">the things people ask first.</h2>
        <p className="max-w-[38ch] text-[17px] leading-[1.6] text-ink-body text-pretty">seven answers, each one true of the code as it is today.</p>
        <a href={`${repo.url}/issues/new`} target="_blank" rel="noopener" className="link-slide self-start text-[15px] font-medium text-ink">
          ask yours on github →
        </a>
      </div>

      <ol className="flex flex-col">
        {questions.map((item, i) => {
          const on = i === open;
          return (
            <li key={item.q} className="border-t last:border-b" style={{ borderColor: "var(--divider)" }}>
              <button
                type="button"
                aria-expanded={on}
                onClick={() => setOpen(on ? -1 : i)}
                className="group flex w-full cursor-pointer items-baseline gap-4 py-5 text-left outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                <span className="w-6 shrink-0 text-[12.5px] tabular-nums text-ink-faint">{String(i + 1).padStart(2, "0")}</span>
                <span className={["flex-1 text-[17px] font-medium tracking-[-0.02em] sm:text-[19px] transition-colors duration-200", on ? "text-ink" : "text-ink-faint group-hover:text-ink-body"].join(" ")}>
                  {item.q}
                </span>
                <span aria-hidden className={["shrink-0 text-[18px] leading-none text-ink-faint transition-transform duration-300", on ? "rotate-45" : ""].join(" ")} style={{ transitionTimingFunction: "var(--ease-spring)" }}>
                  +
                </span>
              </button>
              <div className="grid transition-[grid-template-rows] duration-500" style={{ gridTemplateRows: on ? "1fr" : "0fr", transitionTimingFunction: "var(--ease-out-soft)" }}>
                <div className="overflow-hidden">
                  <p className="max-w-[60ch] pb-6 pl-10 text-[15px] sm:text-[16px] leading-[1.65] text-ink-body text-pretty">{item.a}</p>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
