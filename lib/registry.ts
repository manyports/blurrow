/* The catalogue. Every component page is generated from an entry here:
   `file` names the source in components/ui (its local imports are
   resolved for the install step), and each example name maps to a file
   in examples/ whose source is shown under the Code tab.            */

export interface RegistryExample {
  name: string;
  title: string;
  description?: string;
}

export interface RegistryEntry {
  slug: string;
  name: string;
  category: Category;
  description: string;
  file: string;
  usage: string;
  /** The first example is the page's hero preview */
  examples: RegistryExample[];
  /** Earlier slugs for a renamed component, so old links and `blurrow add <old>` still find it */
  aliases?: string[];
}

export const categories = [
  "actions",
  "forms",
  "navigation",
  "overlays",
  "feedback",
  "data display",
  "layout",
  "cards",
] as const;

export type Category = (typeof categories)[number];

const ex = (name: string, title: string, description?: string): RegistryExample => ({
  name,
  title,
  description,
});

export const registry: RegistryEntry[] = [
  /* ── Actions ─────────────────────────────────────────────────── */
  {
    slug: "button",
    name: "button",
    category: "actions",
    description: "a raised face sitting in a bezel. the bezel stays put, the face lifts when you hover and sinks when you press.",
    file: "Button",
    usage: `<Button variant="primary">get started</Button>`,
    examples: [
      ex("button-demo", "default"),
      ex("button-variants", "variants", "primary and secondary are layered; outline is a lighter bezel; ghost is a single flat face."),
      ex("button-sizes", "sizes"),
      ex("button-with-icon", "with icon", "a trailing icon leans toward where the button is taking you."),
      ex("button-icon", "icon only", "use size=\"icon\" for a bezel-less key, or square for a layered one."),
      ex("button-on-dark", "on a dark surface", "tone=\"dark\" swaps secondary and outline to a dark face so they don't glare."),
    ],
  },
  {
    slug: "button-group",
    name: "button group",
    category: "actions",
    description: "a few keys sharing one bezel. handy for toolbars and social links.",
    file: "ButtonGroup",
    usage: `<ButtonGroup
  label="text formatting"
  items={[
    { label: "bold", content: <BoldIcon /> },
    { label: "italic", content: <ItalicIcon /> },
  ]}
/>`,
    examples: [
      ex("button-group-demo", "default"),
      ex("button-group-wide", "wide keys", "set wide on an item to size it to its content instead of a square."),
    ],
  },
  {
    slug: "close-button",
    name: "close button",
    category: "actions",
    description: "the little key that closes alerts, banners, modals and drawers.",
    file: "CloseButton",
    usage: `<CloseButton onClick={onClose} />`,
    examples: [
      ex("close-button-demo", "default"),
      ex("close-button-dark", "dark tone"),
    ],
  },
  {
    slug: "reaction-bar",
    name: "reaction bar",
    category: "actions",
    description: "emoji reactions that count up when people tap them. for comments, messages, posts or anything people respond to.",
    file: "ReactionBar",
    usage: `<ReactionBar />`,
    examples: [ex("reaction-bar-demo", "default")],
  },
  {
    slug: "share-buttons",
    name: "share buttons",
    category: "actions",
    description: "share a page to social sites, or copy its link.",
    file: "ShareButtons",
    usage: `<ShareButtons url={url} title={title} />`,
    examples: [ex("share-buttons-demo", "default")],
  },

  /* ── Forms ───────────────────────────────────────────────────── */
  {
    slug: "input",
    name: "input",
    category: "forms",
    description: "a text field set into the surface. when you focus it, the well comes up flush and draws its border.",
    file: "Input",
    usage: `<Input label="email" placeholder="you@example.com" />`,
    examples: [
      ex("input-demo", "default"),
      ex("input-with-label", "with label and hint"),
      ex("input-with-icon", "with icon"),
      ex("input-layered", "layered, next to a button"),
      ex("input-error", "error"),
      ex("input-disabled", "disabled"),
    ],
  },
  {
    slug: "password-input",
    name: "password input",
    category: "forms",
    description: "a sunken field with a small key to show what you typed, and a strength meter if you want one. the key never takes focus from the field.",
    file: "PasswordInput",
    usage: `<PasswordInput label="new password" showStrength />`,
    examples: [
      ex("password-input-demo", "default", "the meter lights a step at a time as the password gets longer and more mixed."),
      ex("password-input-error", "with an error"),
    ],
  },
  {
    slug: "number-input",
    name: "number input",
    category: "forms",
    description: "a field for numbers, with two little keys that step it up and down. hold one to keep going, or use the arrow keys.",
    file: "NumberInput",
    usage: `<NumberInput label="seats" value={seats} onChange={setSeats} min={1} max={20} />`,
    examples: [
      ex("number-input-demo", "default"),
      ex("number-input-units", "units and decimals", "prefix and suffix hold a unit; step sets the size of each nudge and how many decimals show."),
      ex("number-input-error", "error"),
    ],
  },
  {
    slug: "date-picker",
    name: "date picker",
    category: "forms",
    description: "a field that opens a calendar. arrows move by day and week, page up and down flip the month.",
    file: "DatePicker",
    usage: `<DatePicker label="publish on" value={date} onChange={setDate} />`,
    examples: [
      ex("date-picker-demo", "default"),
      ex("date-picker-limits", "limits", "min, max and isdatedisabled keep people to the days that work."),
      ex("calendar-demo", "calendar on its own", "the grid is exported as Calendar, for when the month should always be showing."),
    ],
  },
  {
    slug: "date-range-picker",
    name: "date range picker",
    category: "forms",
    description: "two months side by side. click where it starts and where it ends, and the days between sink into a well.",
    file: "DateRangePicker",
    usage: `<DateRangePicker label="report period" value={range} onChange={setRange} />`,
    examples: [
      ex("date-range-picker-demo", "with presets"),
      ex("date-range-picker-single", "one month", "singlemonth keeps the panel narrow; min stops you booking the past."),
    ],
  },
  {
    slug: "time-picker",
    name: "time picker",
    category: "forms",
    description: "columns of hours and minutes, with am and pm if you want them. the value is always a plain “14:30”.",
    file: "TimePicker",
    usage: `<TimePicker label="reminder" value={time} onChange={setTime} />`,
    examples: [
      ex("time-picker-demo", "default"),
      ex("time-picker-12h", "12-hour, with limits"),
    ],
  },
  {
    slug: "color-picker",
    name: "color picker",
    category: "forms",
    description: "a field holding a chip of the colour. open it for a saturation area, a hue strip, a hex field and swatches.",
    file: "ColorPicker",
    usage: `<ColorPicker label="accent colour" value={color} onChange={setColor} />`,
    examples: [
      ex("color-picker-demo", "default"),
      ex("color-picker-inline", "inline", "inline puts the panel straight on the page, with no field in front."),
      ex("color-picker-swatches", "custom swatches", "pass your own palette as swatches, or [] to hide the row."),
    ],
  },
  {
    slug: "slider",
    name: "slider",
    category: "forms",
    description: "a raised knob riding in a groove. give it two numbers and it becomes a range with a knob at each end.",
    file: "Slider",
    usage: `<Slider label="volume" value={volume} onChange={setVolume} />`,
    examples: [
      ex("slider-demo", "default"),
      ex("slider-range", "range", "pass a pair of numbers and you get two knobs that can't cross."),
      ex("slider-marks", "marks and disabled"),
    ],
  },
  {
    slug: "knob",
    name: "knob",
    category: "forms",
    description: "a raised dial with a groove round it that lights up to the value. take hold and turn it round, or press the scale to jump there; − and + step it exactly. shift for fine, double-click to reset, and the wheel and arrow keys work too.",
    file: "Knob",
    usage: `<Knob label="volume" value={volume} onChange={setVolume} />`,
    examples: [
      ex("knob-demo", "default"),
      ex("knob-sizes", "sizes and ranges", "any min, max and step, and showvalue can format the number."),
    ],
  },
  {
    slug: "combobox",
    name: "combobox",
    category: "forms",
    description: "a select you can type into. the list narrows as you go, and the bit that matched turns bold.",
    file: "Combobox",
    usage: `<Combobox label="language" options={options} value={value} onChange={setValue} />`,
    examples: [
      ex("combobox-demo", "default"),
      ex("combobox-descriptions", "descriptions and keywords", "keywords match without being shown, so “gmt” finds london."),
    ],
  },
  {
    slug: "otp-input",
    name: "otp input",
    category: "forms",
    description: "a row of little wells for a verification code. typing moves you along, and pasting the whole code fills them all.",
    file: "OtpInput",
    usage: `<OtpInput length={6} onComplete={verify} />`,
    examples: [
      ex("otp-input-demo", "default"),
      ex("otp-input-alphanumeric", "letters and masking"),
    ],
  },
  {
    slug: "textarea",
    name: "textarea",
    category: "forms",
    description: "a field for longer writing. it can grow with what you type if you'd like.",
    file: "Textarea",
    usage: `<Textarea label="bio" placeholder="tell us about yourself…" />`,
    examples: [
      ex("textarea-demo", "default"),
      ex("textarea-auto-resize", "auto resize"),
      ex("textarea-error", "error"),
    ],
  },
  {
    slug: "select",
    name: "select",
    category: "forms",
    description: "looks like a field, opens a panel of options. works with the keyboard too.",
    file: "Select",
    usage: `<Select options={options} value={value} onChange={setValue} />`,
    examples: [
      ex("select-demo", "default"),
      ex("select-with-label", "with label"),
      ex("select-disabled", "disabled"),
    ],
  },
  {
    slug: "multi-select",
    name: "multi-select",
    category: "forms",
    description: "several picks from a fixed list. picks sit in the field as chips; the list stays open while you tick things off, and backspace takes the last one away.",
    file: "MultiSelect",
    usage: `<MultiSelect label="regions" options={regions} value={picked} onChange={setPicked} />`,
    examples: [
      ex("multi-select-demo", "default"),
      ex("multi-select-max", "with a limit", "max stops adding once that many are picked; the rest grey out."),
    ],
  },
  {
    slug: "checkbox",
    name: "checkbox",
    category: "forms",
    description: "a small sunken box. the check pops in and draws itself when you tick it.",
    file: "Checkbox",
    usage: `<Checkbox label="weekly digest" checked={checked} onChange={setChecked} />`,
    examples: [
      ex("checkbox-demo", "default"),
      ex("checkbox-with-description", "with description"),
      ex("checkbox-indeterminate", "indeterminate"),
      ex("checkbox-disabled", "disabled"),
    ],
  },
  {
    slug: "radio-group",
    name: "radio group",
    category: "forms",
    description: "pick one option from a few. the dot slides over to whatever you choose.",
    file: "Radio",
    usage: `<RadioGroup options={options} value={value} onChange={setValue} />`,
    examples: [
      ex("radio-group-demo", "default"),
      ex("radio-group-disabled", "disabled option"),
    ],
  },
  {
    slug: "toggle",
    name: "toggle",
    category: "forms",
    description: "a switch for settings that should take effect right away.",
    file: "Toggle",
    usage: `<Toggle label="email notifications" checked={on} onChange={setOn} />`,
    examples: [
      ex("toggle-demo", "default"),
      ex("toggle-with-description", "with description"),
      ex("toggle-disabled", "disabled"),
    ],
  },
  {
    slug: "rating",
    name: "rating",
    category: "forms",
    description: "stars (or any mark) you can pick. hovering previews, picking pops the star, and read-only ratings fill part of a star for fractions.",
    file: "Rating",
    usage: `<Rating label="how was it?" value={stars} onChange={setStars} />`,
    examples: [
      ex("rating-demo", "default", "labels names each value and shows it beside the stars."),
      ex("rating-read-only", "read-only", "readonly shows fractions like 4.6."),
    ],
  },
  {
    slug: "tag-input",
    name: "tag input",
    category: "forms",
    description: "type a word, hit enter or a comma, and it turns into a tag. backspace takes it away.",
    file: "TagInput",
    usage: `<TagInput value={tags} onChange={setTags} label="tags" />`,
    examples: [
      ex("tag-input-demo", "default"),
      ex("tag-input-max", "limited", "maxtags caps how many tags can be added."),
    ],
  },
  {
    slug: "radio-cards",
    name: "radio cards",
    category: "forms",
    description: "bigger choices, like a plan. the options sit in one well and a raised thumb springs to the one you pick.",
    file: "RadioCards",
    usage: `<RadioCards label="plan" options={plans} value={plan} onChange={setPlan} />`,
    examples: [
      ex("radio-cards-demo", "default"),
      ex("radio-cards-columns", "columns and icons"),
    ],
  },
  {
    slug: "segmented-control",
    name: "segmented control",
    category: "forms",
    description: "one choice out of a few, as a well with a raised thumb that slides to the pick. the same object as tabs, but a form value instead of navigation.",
    file: "SegmentedControl",
    usage: `<SegmentedControl
  value={billing}
  onChange={setBilling}
  options={[{ value: "monthly", label: "monthly" }, { value: "yearly", label: "yearly" }]}
/>`,
    examples: [
      ex("segmented-control-demo", "default"),
      ex("segmented-control-icons", "icons", "give icon-only segments an arialabel so they're read out."),
    ],
  },
  {
    slug: "file-upload",
    name: "file upload",
    category: "forms",
    description: "a well you drop files into. each one lands in a list with its size, a progress bar while it uploads and a key to remove it.",
    file: "FileUpload",
    usage: `<FileUpload label="attachments" upload={(file, onProgress) => send(file, onProgress)} />`,
    examples: [
      ex("file-upload-demo", "with uploading", "pass upload and the bars fill as you report progress; name a file “fail” to see an error."),
      ex("file-upload-single", "one image"),
    ],
  },
  /* ── Navigation ──────────────────────────────────────────────── */
  {
    slug: "tabs",
    name: "tabs",
    category: "navigation",
    description: "a sunken well with a raised thumb that slides between tabs. arrow keys work as well.",
    file: "Tabs",
    usage: `<Tabs
  tabs={[
    { key: "overview", label: "overview", content: <p>…</p> },
    { key: "activity", label: "activity", content: <p>…</p> },
  ]}
/>`,
    examples: [
      ex("tabs-demo", "default"),
      ex("tabs-segmented", "segmented control", "leave out content and listen to onchange to use the well as a segmented control."),
    ],
  },
  {
    slug: "navbar",
    name: "navbar",
    category: "navigation",
    description: "a floating bar for the top of a site: the brand, links in a well with a thumb under the current page, and actions. on a phone it folds into a menu.",
    file: "Navbar",
    usage: `<Navbar brand={<Logo />} links={links} active={page} actions={<Button size="sm">sign in</Button>} />`,
    examples: [
      ex("navbar-demo", "default", "make the window narrow to see the phone menu. pass linkas={Link} to use your router's links."),
    ],
  },
  {
    slug: "pagination",
    name: "pagination",
    category: "navigation",
    description: "page numbers in a well, with a thumb that slides to the page you're on.",
    file: "Pagination",
    usage: `<Pagination currentPage={page} totalPages={12} onPageChange={setPage} />`,
    examples: [ex("pagination-demo", "default")],
  },
  {
    slug: "breadcrumb",
    name: "breadcrumb",
    category: "navigation",
    description: "shows where you are, and how you got there.",
    file: "Breadcrumb",
    usage: `<Breadcrumb items={[{ label: "home", href: "/" }, { label: "components" }]} />`,
    examples: [ex("breadcrumb-demo", "default")],
  },
  {
    slug: "sidebar",
    name: "sidebar",
    category: "navigation",
    description: "grouped navigation in a panel. a dark pill slides to whatever's active.",
    file: "Sidebar",
    usage: `<Sidebar sections={sections} active={active} onSelect={setActive} />`,
    examples: [ex("sidebar-demo", "default")],
  },
  {
    slug: "tree-view",
    name: "tree view",
    category: "navigation",
    description: "folders inside folders. arrow keys walk the tree the way a file manager does, and branches fold open smoothly.",
    file: "TreeView",
    usage: `<TreeView items={files} defaultExpanded={["src"]} onSelect={open} />`,
    examples: [
      ex("tree-view-demo", "default", "right opens a folder or steps into it, left closes it or steps out."),
    ],
  },
  {
    slug: "steps",
    name: "steps",
    category: "navigation",
    description: "shows how far along someone is in a flow with a few steps.",
    file: "Steps",
    usage: `<Steps current={1} steps={[{ label: "account" }, { label: "profile" }, { label: "done" }]} />`,
    examples: [
      ex("steps-demo", "default"),
      ex("steps-interactive", "interactive"),
    ],
  },
  {
    slug: "table-of-contents",
    name: "table of contents",
    category: "navigation",
    description: "a thin track with a marker that follows the section in view. the one on the right of these pages is this component.",
    file: "TableOfContents",
    usage: `<TableOfContents items={headings} activeKey={active} onSelect={scrollTo} />`,
    examples: [ex("table-of-contents-demo", "default")],
  },
  {
    slug: "command-palette",
    name: "command palette",
    category: "navigation",
    description: "a searchable list of actions in a dialog. press ⌘k on this site to try the one that searches these docs.",
    file: "CommandPalette",
    usage: `<CommandPalette open={open} onClose={() => setOpen(false)} sections={sections} />`,
    examples: [ex("command-palette-demo", "default")],
  },

  /* ── Overlays ────────────────────────────────────────────────── */
  {
    slug: "modal",
    name: "modal",
    category: "overlays",
    description: "a dialog that springs in over the page. escape closes it and focus goes back where it was.",
    file: "Modal",
    usage: `<Modal open={open} onClose={() => setOpen(false)} title="delete project?" actions={actions} />`,
    examples: [
      ex("modal-demo", "default"),
      ex("modal-with-form", "with content"),
    ],
  },
  {
    slug: "confirm-dialog",
    name: "confirm dialog",
    category: "overlays",
    description: "are you sure? a modal with both answers in place. for things that can't be undone, hold makes the yes a key you have to press and hold.",
    file: "ConfirmDialog",
    usage: `<ConfirmDialog open={open} onClose={close} onConfirm={remove} title="delete project?" tone="danger" hold />`,
    examples: [
      ex("confirm-dialog-demo", "hold to confirm"),
      ex("confirm-dialog-simple", "plain", "return a promise from onconfirm and the dialog waits with a spinner."),
      ex("hold-button-demo", "hold button on its own", "holdbutton works anywhere: a fill sweeps across while held and drains if you let go early."),
    ],
  },
  {
    slug: "drawer",
    name: "drawer",
    category: "overlays",
    description: "a panel that slides in from the side, for things that don't need the whole page.",
    file: "Drawer",
    usage: `<Drawer open={open} onClose={() => setOpen(false)} title="edit settings">…</Drawer>`,
    examples: [
      ex("drawer-demo", "default"),
      ex("drawer-left", "left side"),
    ],
  },
  {
    slug: "lightbox",
    name: "lightbox",
    category: "overlays",
    description: "a grid of thumbnails; a click lifts one out and opens it to fill the window, and closing puts it back where it came from.",
    file: "Lightbox",
    usage: `<Lightbox images={[{ src: "/photo.jpg", alt: "…" }]} columns={3} />`,
    examples: [
      ex("lightbox-demo", "default", "arrow keys page through; escape or a click closes."),
    ],
  },
  {
    slug: "popover",
    name: "popover",
    category: "overlays",
    description: "a bit of content that opens next to whatever you clicked.",
    file: "Popover",
    usage: `<Popover trigger={<Button variant="secondary">open</Button>}>…</Popover>`,
    examples: [
      ex("popover-demo", "default"),
      ex("popover-positions", "positions"),
    ],
  },
  {
    slug: "tooltip",
    name: "tooltip",
    category: "overlays",
    description: "a short label that shows up when you hover or focus something.",
    file: "Tooltip",
    usage: `<Tooltip content="edit name"><Button>edit</Button></Tooltip>`,
    examples: [
      ex("tooltip-demo", "default"),
      ex("tooltip-positions", "positions"),
    ],
  },
  {
    slug: "dropdown-menu",
    name: "dropdown menu",
    category: "overlays",
    description: "a menu of actions under a trigger, with shortcuts, dividers and a red one for deleting.",
    file: "DropdownMenu",
    usage: `<DropdownMenu trigger={<Button variant="secondary">options</Button>} items={items} onSelect={handle} />`,
    examples: [
      ex("dropdown-menu-demo", "default"),
      ex("dropdown-menu-with-icons", "with icons"),
    ],
  },
  {
    slug: "context-menu",
    name: "context menu",
    category: "overlays",
    description: "the dropdown menu's panel, opened where you right-click. long-press works on touch, shift f10 on a keyboard.",
    file: "ContextMenu",
    usage: `<ContextMenu items={items} onSelect={handle}>…</ContextMenu>`,
    examples: [ex("context-menu-demo", "default")],
  },
  {
    slug: "hover-card",
    name: "hover card",
    category: "overlays",
    description: "a preview that floats up when you rest on a link or a name, and stays while you move into it.",
    file: "HoverCard",
    usage: `<HoverCard trigger={<a href="/ada">ada</a>}>…</HoverCard>`,
    examples: [ex("hover-card-demo", "default")],
  },
  {
    slug: "toast",
    name: "toast",
    category: "overlays",
    description: "little notes that stack up in the corner and fan out when you hover. wrap your app in ToastProvider, then call toast() from anywhere.",
    file: "Toast",
    usage: `// app/layout.tsx
<ToastProvider>{children}</ToastProvider>

// anywhere below it
const { toast } = useToast();
toast({ title: "changes saved", variant: "success" });`,
    examples: [
      ex("toast-demo", "default"),
      ex("toast-variants", "variants"),
    ],
  },

  /* ── Feedback ────────────────────────────────────────────────── */
  {
    slug: "alert",
    name: "alert",
    category: "feedback",
    description: "a message that sits in the page, with an icon tile that changes per variant.",
    file: "Alert",
    usage: `<Alert variant="success" title="payment received" description="your invoice has been sent." />`,
    examples: [
      ex("alert-demo", "default"),
      ex("alert-variants", "variants"),
      ex("alert-dismissible", "dismissible"),
    ],
  },
  {
    slug: "callout",
    name: "callout",
    category: "feedback",
    description: "a note set into the content: tips, caveats and warnings inside settings, forms and docs. sunken, because it belongs to the page instead of interrupting it.",
    file: "Callout",
    usage: `<Callout variant="tip" title="good to know">…</Callout>`,
    examples: [
      ex("callout-demo", "variants"),
    ],
  },
  {
    slug: "banner",
    name: "banner",
    category: "feedback",
    description: "a wide announcement strip, built just like a primary button.",
    file: "Banner",
    usage: `<Banner dismissible>blurrow v1.0 is out.</Banner>`,
    examples: [
      ex("banner-demo", "default"),
      ex("banner-variants", "variants"),
      ex("banner-with-action", "with action"),
    ],
  },
  {
    slug: "progress",
    name: "progress",
    category: "feedback",
    description: "a track that fills up as something gets done.",
    file: "Progress",
    usage: `<Progress label="uploading" value={64} showValue />`,
    examples: [
      ex("progress-demo", "default"),
      ex("progress-stacked", "stacked"),
    ],
  },
  {
    slug: "scroll-progress",
    name: "scroll progress",
    category: "feedback",
    description: "a hairline along the top of the window that fills as the page scrolls. good on long settings pages, docs and checkouts.",
    file: "ScrollProgress",
    usage: `<ScrollProgress />`,
    examples: [ex("scroll-progress-demo", "default", "it's mounted on this page. scroll and watch the top edge of the window.")],
    aliases: ["reading-progress"],
  },
  {
    slug: "meter",
    name: "meter",
    category: "feedback",
    description: "a row of lamps for a reading: disk space, a score, a load. the reading lights them from the left; set low, high and optimum and the lit run turns green, amber or red with the zone it's in, like html's meter.",
    file: "Meter",
    usage: `<Meter label="disk used" value={82} low={60} high={80} optimum={20} />`,
    examples: [
      ex("meter-demo", "default"),
    ],
  },
  {
    slug: "skeleton",
    name: "skeleton",
    category: "feedback",
    description: "placeholders while things load. one band of light sweeps across all of them together.",
    file: "Skeleton",
    usage: `<Skeleton variant="text" lines={3} />`,
    examples: [
      ex("skeleton-demo", "default"),
      ex("skeleton-card", "cards"),
    ],
  },
  {
    slug: "spinner",
    name: "spinner",
    category: "feedback",
    description: "a small arc going round, for waits too short or too vague for a progress bar. it takes the text colour around it.",
    file: "Spinner",
    usage: `<Spinner label="loading" />`,
    examples: [
      ex("spinner-demo", "default"),
      ex("spinner-in-button", "in a button"),
    ],
  },
  {
    slug: "empty-state",
    name: "empty state",
    category: "feedback",
    description: "what to show when a list or page has nothing in it yet, plus something to do about it.",
    file: "EmptyState",
    usage: `<EmptyState title="no projects yet" description="…" action={<Button>new project</Button>} />`,
    examples: [ex("empty-state-demo", "default")],
  },

  /* ── Data display ────────────────────────────────────────────── */
  {
    slug: "badge",
    name: "badge",
    category: "data display",
    description: "a small raised label for status and little bits of info.",
    file: "Badge",
    usage: `<Badge variant="accent">new</Badge>`,
    examples: [
      ex("badge-demo", "default"),
      ex("badge-variants", "variants"),
    ],
  },
  {
    slug: "avatar",
    name: "avatar",
    category: "data display",
    description: "someone's photo, or their initials on a raised tile when there isn't one.",
    file: "Avatar",
    usage: `<Avatar name="ada lovelace" />`,
    examples: [
      ex("avatar-demo", "default"),
      ex("avatar-sizes", "sizes"),
      ex("avatar-group", "group", "avatargroup overlaps its children and collapses the rest into a count."),
    ],
  },
  {
    slug: "kbd",
    name: "kbd",
    category: "data display",
    description: "a little keycap for keyboard shortcuts.",
    file: "Kbd",
    usage: `<Kbd>⌘k</Kbd>`,
    examples: [ex("kbd-demo", "default")],
  },
  {
    slug: "table",
    name: "table",
    category: "data display",
    description: "rows of data in a panel. you can render cells however you like and make rows clickable.",
    file: "Table",
    usage: `<Table columns={columns} rows={rows} title="recent orders" />`,
    examples: [ex("table-demo", "default")],
  },
  {
    slug: "kanban",
    name: "kanban",
    category: "data display",
    description: "columns of cards you drag between. the card lifts while you hold it and the others slide out of its way.",
    file: "Kanban",
    usage: `<Kanban columns={columns} onChange={setColumns} />`,
    examples: [
      ex("kanban-demo", "default", "on a keyboard: space picks a card up, arrows move it, space drops it, escape puts it back."),
    ],
  },
  {
    slug: "separator",
    name: "separator",
    category: "data display",
    description: "a groove scored into the surface, with room for a word in the middle.",
    file: "Separator",
    usage: `<Separator label="or" />`,
    examples: [
      ex("separator-demo", "with a label"),
      ex("separator-vertical", "vertical"),
    ],
  },
  {
    slug: "data-list",
    name: "data list",
    category: "data display",
    description: "labels and values, for describing one thing in detail.",
    file: "DataList",
    usage: `<DataList items={[{ label: "owner", value: "ada" }]} />`,
    examples: [
      ex("data-list-demo", "default"),
      ex("data-list-two-columns", "two columns"),
    ],
  },
  {
    slug: "stat",
    name: "stat",
    category: "data display",
    description: "a big number that counts up into place, with a label and a trend.",
    file: "Stat",
    usage: `<StatRow>
  <Stat value={2847} label="total visits" trend="↑ 12%" />
</StatRow>`,
    examples: [ex("stat-demo", "default")],
  },
  {
    slug: "stat-card",
    name: "stat card",
    category: "data display",
    description: "a number on a card, with how it's changed and an optional sparkline.",
    file: "StatCard",
    usage: `<StatCard label="monthly visitors" value={24891} delta={{ value: "12.4%", direction: "up" }} />`,
    examples: [
      ex("stat-card-demo", "default"),
      ex("stat-card-dark", "dark"),
    ],
  },
  {
    slug: "sparkline",
    name: "sparkline",
    category: "data display",
    description: "a line with no axes, for a trend beside a number. it sweeps in from the left and the latest value lands last.",
    file: "Sparkline",
    usage: `<Sparkline data={[22, 28, 26, 35, 40]} />`,
    examples: [
      ex("sparkline-demo", "default"),
    ],
  },
  {
    slug: "timeline",
    name: "timeline",
    category: "data display",
    description: "a list of things that happened, newest first.",
    file: "Timeline",
    usage: `<Timeline items={events} />`,
    examples: [ex("timeline-demo", "default")],
  },
  {
    slug: "countdown",
    name: "countdown",
    category: "data display",
    description: "time left until something, as raised tiles whose digits roll over. it shows dashes on the server instead of a guess.",
    file: "Countdown",
    usage: `<Countdown to="2027-01-01T00:00:00Z" onComplete={launch} />`,
    examples: [
      ex("countdown-demo", "default"),
      ex("countdown-short", "minutes and seconds", "units picks the tiles; labels renames them."),
    ],
  },
  {
    slug: "code-block",
    name: "code block",
    category: "data display",
    description: "code on a raised face, with the filename up top, light highlighting and a copy key.",
    file: "CodeBlock",
    usage: `<CodeBlock language="tsx" title="app.tsx" code={source} />`,
    examples: [
      ex("code-block-demo", "default"),
      ex("code-block-plain", "plain text", "languages other than js/ts are shown without highlighting."),
    ],
  },
  {
    slug: "image-compare",
    name: "image compare",
    category: "data display",
    description: "two pictures in one frame, split by a divider you drag. a click sends the divider gliding there.",
    file: "ImageCompare",
    usage: `<ImageCompare before={<img src="/before.jpg" alt="…" />} after={<img src="/after.jpg" alt="…" />} />`,
    examples: [
      ex("image-compare-demo", "default", "the grip is a slider too: focus it and use the arrow keys."),
    ],
  },
  {
    slug: "accordion",
    name: "accordion",
    category: "data display",
    description: "sections that open up when you click them.",
    file: "Accordion",
    usage: `<Accordion items={[{ key: "1", title: "is it free?", content: "yes." }]} />`,
    examples: [
      ex("accordion-demo", "default"),
      ex("accordion-multiple", "multiple open"),
    ],
  },
  {
    slug: "collapsible",
    name: "collapsible",
    category: "data display",
    description: "one section that folds away, like advanced settings. for a list of sections, use accordion.",
    file: "Collapsible",
    usage: `<Collapsible title="advanced settings">…</Collapsible>`,
    examples: [
      ex("collapsible-demo", "default"),
      ex("collapsible-framed", "framed", "framed puts it on a raised panel, with room for a count beside the title."),
    ],
  },
  {
    slug: "scroll-area",
    name: "scroll area",
    category: "layout",
    description: "a box that scrolls, with edges that fade only on the sides that have more to see.",
    file: "ScrollArea",
    usage: `<ScrollArea maxHeight={240}>…</ScrollArea>`,
    examples: [
      ex("scroll-area-demo", "default"),
      ex("scroll-area-horizontal", "horizontal"),
    ],
  },
  {
    slug: "resizable-panels",
    name: "resizable panels",
    category: "layout",
    description: "two panes sharing a box, with a handle between them. drag it, use the arrow keys, or double-click to reset.",
    file: "ResizablePanels",
    usage: `<ResizablePanels first={<Folders />} second={<Message />} defaultSize={35} />`,
    examples: [
      ex("resizable-panels-demo", "default"),
      ex("resizable-panels-vertical", "vertical"),
    ],
  },

  /* ── Cards ───────────────────────────────────────────────────── */
  {
    slug: "card-shell",
    name: "card shell",
    category: "cards",
    description: "the frame every card is built on: a bezel holding a face. content goes on the face, buttons and context go on the strip below.",
    file: "CardShell",
    usage: `<CardShell rail={<Button size="sm">open</Button>}>…</CardShell>`,
    examples: [
      ex("card-shell-demo", "default"),
      ex("card-shell-text-rail", "text rail", "railkind=\"text\" indents plain context to the face's text edge."),
      ex("card-shell-dark", "dark"),
    ],
  },
  {
    slug: "card",
    name: "card",
    category: "cards",
    description: "ready-made cards in two layouts: split (title and picture side by side) and stack (picture on top).",
    file: "Card",
    usage: `<Card title="field notes" subtitle="new ideas every week" actions={<Button size="sm">open</Button>} />`,
    examples: [
      ex("card-demo", "split"),
      ex("card-stack", "stack"),
      ex("card-grid", "grid", "cardgrid lays cards out two-up and stacks them on small screens."),
    ],
  },
  {
    slug: "quote-card",
    name: "quote card",
    category: "cards",
    description: "a quote or testimonial, with who said it on the strip below.",
    file: "QuoteCard",
    usage: `<QuoteCard quote="…" author="ada lovelace" role="analyst" />`,
    examples: [
      ex("quote-card-demo", "default"),
      ex("quote-card-dark", "dark"),
    ],
  },
  {
    slug: "spotlight-card",
    name: "spotlight card",
    category: "cards",
    description: "a big card for announcements, with room for an eyebrow, an icon and a couple of buttons.",
    file: "SpotlightCard",
    usage: `<SpotlightCard title="realtime collaboration is here." subtitle="…" actions={…} />`,
    examples: [
      ex("spotlight-card-demo", "default"),
      ex("spotlight-card-light", "light"),
    ],
  },
  {
    slug: "profile-card",
    name: "profile card",
    category: "cards",
    description: "a person, team or account on a card: an avatar on a sunken cover, with room for an action beside the name.",
    file: "ProfileCard",
    usage: `<ProfileCard name="ada lovelace" description="…" action={<Button size="sm">message</Button>} />`,
    examples: [ex("profile-card-demo", "default")],
    aliases: ["author-card"],
  },
  {
    slug: "carousel",
    name: "carousel",
    category: "cards",
    description: "slides that move on by themselves or when you nudge them, with a thin line showing time left.",
    file: "Carousel",
    usage: `<Carousel autoPlay items={[<CarouselSlide key="a" title="…" />]} />`,
    examples: [ex("carousel-demo", "default")],
  },

];

/* Parts that need a taller stage to show at their real size (cards, tables, carousels) */
export const largeStage = new Set(["card", "card-shell", "carousel", "table", "sidebar", "spotlight-card", "stat-card", "stat", "skeleton"]);

export function getEntry(slug: string) {
  return registry.find((e) => e.slug === slug);
}

export function entriesByCategory() {
  return categories.map((category) => ({
    category,
    entries: registry.filter((e) => e.category === category),
  }));
}

/* Prev / next follow the sidebar's order, not the array's */
export function getNeighbours(slug: string) {
  const ordered = entriesByCategory().flatMap((g) => g.entries);
  const i = ordered.findIndex((e) => e.slug === slug);
  return { prev: ordered[i - 1], next: ordered[i + 1] };
}
