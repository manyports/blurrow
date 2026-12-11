# changelog

everything that changed in blurrow, newest first. the shape follows [keep a changelog](https://keepachangelog.com/en/1.1.0/).

a note on numbers: the first commit is called "blurrow 1.0", but the package on npm is at 0.4.0. the versions below are the npm ones, since that's what people install.

## 0.4.0 (2026-12-11)

### added

- two cuts of the kit: astana, the default, with soft corners, and tokyo, with tight ones (each radius pulled in to a quarter of itself plus a pixel; circles stay circles). set `data-variant="tokyo"` on `<html>` (or the class `tokyo`), or on any element to cut just that part. menus and popovers follow the part that opened them. corners now come from `rounded-4` to `rounded-28`, defined in the stylesheet through the cut: if you copied components with the cli, update `styles.css` too. the site's own frame is cut in tokyo; its previews show astana, with a switch to tokyo.
- 18 new components, bringing the kit to 79:
  - forms: knob, segmented control, rating, password input (with a strength meter), multi-select.
  - overlays: confirm dialog, with a hold button for things that can't be undone; lightbox, which opens a thumbnail out to fill the window and puts it back.
  - navigation: navbar, tree view.
  - feedback: callout, meter.
  - data display: sparkline, countdown, collapsible, image compare, kanban.
  - layout, a new category: scroll area, resizable panels.
- stat card's sparkline is now the sparkline component, and it sweeps in when it first appears.

### changed

- blurrow is a general kit, not a blog kit: the "editorial" category is gone, and examples and docs use everyday product content (projects, orders, files) instead of posts and readers.
- `ReadingProgress` is now `ScrollProgress`, under feedback.
- `AuthorCard` is now `ProfileCard`: `bio` is `description`, and the follow button is any `action` you pass.
- reaction bar and share buttons moved to actions.
- motion, everywhere: overlays fade plainly and settle on a spring, then leave on a quick ease-in; modals and the command palette use a gentler spring; buttons press in at once and spring back, and now press for space and enter too; accordion, toast, drawer and tag input exits were retimed. new tokens: `--ease-spring-gentle`, `--ease-in-soft`, `--ease-glide`.

### fixed

- tooltip: moving off and back on while it faded out left it invisible. once one tooltip has shown, the next opens without the delay.
- tag input: new tags animate in instead of just appearing.
- stat: a new value counts on from the current one instead of from zero.

### deprecated

- `ReadingProgress`, `AuthorCard` and `ReadingTime` still export so nothing breaks, but they're out of the docs and will be removed in a later release. `ReadingTime` has no replacement. the old docs urls and `blurrow add` names redirect to the new ones.

## 0.3.0 (2026-11-11)

### added

- input: a `layered` variant that sits in a button's bezel, so a field and a button line up side by side ([#1](https://github.com/manyports/blurrow/pull/1)). it comes with a new example, "layered, next to a button".
- `--knob`: the toggle's knob has its own colour now, so a theme can set it apart from other raised faces.

### changed

- dark theme, reworked: a deeper page, and edges drawn with faint light hairlines instead of black rings (which vanish on dark), so panels, cards and keys separate from what's behind them. the inverse key (primary buttons, checked boxes, inverse badges) is a clean pale key instead of a muddy grey one. fields and wells have a visible rim. a switched-on toggle keeps a pale knob instead of a dark one.
- light theme: `--ink-muted` and `--ink-faint` are a step darker, so they pass contrast on the grey page (4.5:1 and 3:1). fields have a faint resting edge.

### site

these don't change the package, only the website:

- metadata, open graph and twitter images, a sitemap, robots, a web manifest and app icons.
- vercel analytics.
- a new readme with pictures, and a fresh package readme.
- star counts on the landing page.
- dark mode on the landing page, not just the docs. the hero's instrument follows the page's theme until you pick a finish.
- a softer frame around component previews in dark mode.
- "how it's made" is a deck on every screen: the section pins and the four steps slide across as you scroll, each holding still long enough to read, beside a plate that changes with them.
- "the parts" on a phone is a stack of cards: each part pins under the header and the next slides up over it, while the one beneath steps back.
- a new header, the same on every screen: a floating bar with the links in a well and a sliding thumb, a search field and the theme key, on every page. on a phone it's the name and a wide menu key, with search and a light / dark / auto switch inside the menu.

## 0.2.0 (2026-10-30)

### added

- the cli: `npx @blurrow/ui init`, `add`, `list`, `diff` and `doctor`, with `--yes`, `--dry-run` and `--cwd`. `blurrow` works as a shorter name once the package is installed.
- the package ships plain copies of every component in `dist/registry`, which `add` and `diff` work from.

published a minute after the commit "landing page updates & npm package" (d4c2948), so that's what it should contain.

## 0.1.0 (2026-10-30)

### added

- the first npm release of `@blurrow/ui`: the components, their types and `styles.css`, built with tsup from `components/ui`.

this was published about ten minutes before the commit that adds `packages/ui` ("landing page fixes & npm support", 18500e4), so it came from a working copy. exactly what went into it can't be told from the history.

## 0.0.0-stage (2026-10-30)

a test publish, a minute before 0.1.0. not meant to be installed.

## before npm

### added

- "blurrow 1.0" (84ad262): the docs site and 48 components, each with a page, examples and its source, plus the design tokens in `styles.css`.
