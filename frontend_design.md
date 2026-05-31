# InterviewForge — Frontend Design Document

> *Designed for engineers who are serious about getting hired. Every pixel earns its place.*

---

## Design Language

InterviewForge doesn't look like a productivity app. It looks like a war room.

The visual identity sits at the intersection of **editorial precision** and **terminal grit** — inspired by how the best engineers think: structured, fast, no noise. The palette is deep charcoal with sharp off-white type, accented by a single electric teal that only appears when something matters. Typography is set in **DM Serif Display** for headings — authoritative, slightly editorial, nothing like a SaaS tool — and **JetBrains Mono** for data and stats, because numbers in a monospaced font feel like facts, not decorations. Body copy runs in **Instrument Sans**: legible, confident, with a quiet personality.

Layouts breathe. Cards have real weight. Empty states are designed, not forgotten. The interface rewards consistency — the more you use it, the more it feels like it was built specifically for you.

---

## Global Shell

**Topbar**

A single horizontal strip — dark, almost black, `#0F1117`. The logo sits flush left: `INTERVIEW` in DM Serif Display with `FORGE` set in a lighter weight, separated by a thin teal slash `/`. Right side: a ghost notification bell with a count badge in teal, and a circular avatar that opens a dropdown on click. No clutter. No breadcrumbs. No secondary nav.

**Sidebar**

Fixed at 220px. Background one shade lighter than the topbar — `#161A24` — with a faint left-border glow in teal on the active item. Navigation labels are uppercase, tracked wide, 11px — more like document tabs than menu items. Icons are 16px outline Tabler icons, always left of the label, never decorative. Hovering an item shifts it 4px right with a 120ms ease — a subtle physical feel. The bottom of the sidebar holds Settings and Sign Out, separated by a 1px rule, dimmer than the rest, acknowledging they're not the point.

**Page Content Area**

White, but not quite — `#F8F7F4`, a warm near-white that doesn't strain the eyes during long sessions. Content is contained at 1100px max-width with generous 40px side padding. Page headings live in DM Serif Display at 28px. Every page opens with a two-line header block: the page title and a single line of context — not a description, more like a status update.

---

## Page: Dashboard `/dashboard`

The dashboard doesn't greet you. It briefs you.

The opening line under "Dashboard" reads the current date in a muted, monospaced stamp — `FRI, 30 MAY · 3 topics due today`. It sets the tone immediately: you're here to work.

**Layout:** A 3-column asymmetric grid. The left column is widest (45%) and owns the two primary widgets. The right column (55%) is split into a stacked pair.

**Progress Summary Widget** takes the entire left column top. Category names are listed vertically with thin horizontal progress bars — not pill-style, but razor-thin 3px tracks in `#1E222E`, filled with a gradient from teal to a cooler aquamarine based on percentage. The number floats right, set in JetBrains Mono. Categories below 30% completion have a faint amber tint on their row — not alarming, just honest.

**Upcoming Revisions Widget** sits below it. This is a live queue — items have a small left-side color indicator: green for tomorrow or later, amber for today, red for overdue. Topic names are in Instrument Sans medium weight. Due-date labels like *Today* and *In 3 days* are in JetBrains Mono, right-aligned, so the column is scannable in a single glance.

**Interview Readiness Score** takes the top-right. It renders as a large circular arc dial — not a full donut chart, but a 270° sweep. The score number is centered at 64px, DM Serif Display. Below the dial, four small inline checkmarks or crosses show the four contributing factors: Revision Consistency, Topics Completed, Questions Solved, Mock Interviews. Each one either glows teal or stays dim. Nothing more.

**Today's Goals & Recent Activity** share the bottom-right in a 50/50 split. Goals are a simple ordered checklist. Checked items don't disappear — they get a strikethrough and fade to 40% opacity, keeping context without cluttering. Recent Activity is a compact timeline feed: a small left-border line connects the entries, each with an action verb in semibold and a timestamp in monospace.

---

## Page: Categories `/categories`

Think of this as your war board — the top-level view of everything you're tracking.

The page header carries a count in soft muted text: *6 categories · 42 topics total*. A "+ New Category" button sits top-right — teal, no icon, just text with a faint border. It doesn't scream for attention, but it's always there.

**Category Cards** are laid out in a responsive 3-column grid. Each card is `#1A1E2B` — a dark card on the warm light background creates a sharp contrast that makes the grid feel editorial, not clinical. Inside each card:

- Category name in DM Serif Display at 18px, near-white
- A thin progress bar — same 3px design language from the dashboard, but full-width across the card
- A completion percentage and topic count in JetBrains Mono, side by side, separated by a centered dot `·`
- A ghost "View Topics →" link at the bottom that slides 6px right on hover

The overflow menu `⋮` appears only on card hover, top-right corner — Edit and Delete options. No permanent clutter.

Empty category cards — ones with zero topics — carry an italic nudge in muted text: *Nothing here yet. Start building.*

---

## Page: Topics List `/categories/:id`

You landed here from a category card. The breadcrumb at the top reads `DSA / Topics` in two tones: the category name is teal, the slash and "Topics" are dim gray. One click returns you to the grid.

**Filter Bar** sits below the heading — a horizontal strip with three dropdown filters (Status, Difficulty, Next Revision) and a search input. The search is borderless except for a bottom-line underline — an editorial input style that doesn't compete visually with the table below.

**Topics Table** is the main event. Rows alternate very subtly in background — `#F8F7F4` and a barely perceptible `#F2F1EE`. Columns: Title, Status, Difficulty, Next Revision, Actions.

- **Status** is displayed as a small pill tag — color-coded without using green/red (which feel like pass/fail): *Not Started* is cool slate, *Learning* is steel blue, *Practicing* is amber, *Mastered* is teal
- **Difficulty** uses a single filled dot system: one dot for Easy, two for Medium, three for Hard — no labels needed
- **Next Revision** cells show overdue dates in teal italic, future dates in normal weight, and a `—` for topics not yet started
- Row hover shifts the background to `#ECEAE6` and reveals the Edit `✏` and Delete `🗑` action buttons, right-aligned, which are otherwise hidden

Clicking a topic title navigates directly into the detail view. No intermediate step.

---

## Page: Topic Detail `/topics/:id`

This is where preparation actually happens. The design shifts here — the page becomes less of a dashboard and more of a focused workspace.

The header carries the topic title in DM Serif Display at 32px. Below it, two inline selectors — Status and Difficulty — styled as compact segmented controls, not dropdowns. Selecting a new status triggers a subtle background tint shift across the whole header area: Learning brings a blue-tinted wash, Mastered brings a teal one. It's barely perceptible but it registers.

**Notes Editor** occupies two-thirds of the page width. It's a clean markdown-compatible editor — no toolbar by default. Toolbar appears on text selection as a floating bubble (bold, italic, code, heading). The editor background is pure white with a left-side border gutter — thin, 2px, teal — that signals *this is where you build*. Code blocks inside notes render in JetBrains Mono against a near-black background, even in the light theme.

**Revision Panel** runs in the right third as a sticky sidebar. It shows the current Next Revision date at the top, then three large segmented buttons: `Easy`, `Medium`, `Hard`. These are the only large interactive targets on the page — they're designed to be clicked without thinking. Pressing one triggers an animation: the date below ticks forward to its new value (a counter-spin effect on the number), and a small toast appears at the bottom of the screen: *Next revision set for June 7.*

**Linked Questions** appears below the editor — a compact card list, not a table. Each question shows title, source, and difficulty dot. "+ Add Question" at the end is a ghost row with a dashed border.

---

## Page: Question Tracker `/questions`

The question tracker is built for speed — adding, searching, filtering. No ceremony.

The page opens with a stat strip: three monospace numbers side by side — `47 solved`, `12 this month`, `3 today`. Teal numbers, small label below in muted gray. It's motivating without being gamified.

**Filter Bar** mirrors the topics list design: source, difficulty, and topic dropdowns plus a search input. An additional toggle appears here: `Show notes` — a small switch that expands every row to show the attached note. Off by default.

**Questions Table** has six columns: Title, Source, Difficulty, Topic, Solved Date, Actions. Rows are dense — 44px height — because this table is meant to grow long and be scanned quickly. Source names like *LeetCode*, *System Design Primer*, *InterviewBit* are displayed as small monochrome logo-text pills. Difficulty is the same dot system. The Title cell is a link — hovering it shows a tooltip with the attached note preview if one exists.

Clicking "+ Log Question" opens a slide-in drawer from the right — not a modal. The form slides in at 420px wide, leaving the table visible and in context. This choice is intentional: logging a question should feel like a quick annotation, not an interruption.

---

## Page: Revision Scheduler `/revisions`

This is the most time-sensitive page in the app — it answers one question: *what do I need to do today?*

The design responds to urgency. The page has three horizontal sections, each prefixed with a label that's more like a folder tab than a heading: `OVERDUE`, `TODAY`, `UPCOMING`. Section labels are uppercase, tracked wide, 11px — the same style as sidebar nav. Overdue is the only section with a color shift — a very faint red wash on its background, `#FFF5F5`.

**Revision Cards** are wider than table rows — each one is a full-width card with soft shadow. Left edge has a 3px vertical bar: red for overdue, amber for today, gray for upcoming. Inside: topic name in medium weight, category as a small pill tag, and the due label right-aligned. The primary action is a single button: **Mark Reviewed** — after clicking, the card flips (a CSS 3D card-flip transform) to reveal the three rating options: Easy, Medium, Hard. Selecting one collapses and removes the card with a smooth slide-out.

This micro-interaction is the most carefully designed moment in the entire app. It should feel like checking something off a physical list — satisfying, clear, done.

---

## Page: Mock Interview Journal `/interviews`

The journal is personal. The design reflects that — slightly warmer, slightly more narrative.

Each journal entry is a card that defaults to a collapsed summary view: company name in DM Serif Display, date in monospace, interview type as a pill, and a five-star rating rendered as small filled and empty dots. Clicking expands the card in-place, revealing the Mistakes and Learnings fields in a two-column layout — each with a faint left-border in their respective accent colors (amber for Mistakes, teal for Learnings).

**Search** is a full-width bar at the top — typing filters entries in real-time with a subtle fade transition.

**Log Interview** opens a slide-in drawer (same pattern as Question Tracker). The form is clean: Company, Date, Interview Type (a segmented control with six options), a 1–5 star tap-to-rate component, and two large textarea fields for Mistakes and Learnings. These two fields are the most important, so they're given the most space — no character limits indicated, no cramped inputs.

The empty state — before any interviews are logged — shows a single line of italic text: *Your first mock interview will tell you more than a week of solo prep.* No illustration. No button. The "+ Log Interview" button at the top is enough.

---

## Page: Analytics `/analytics`

Analytics earns the right to be data-dense. Every chart here represents time already invested — the design should feel like looking at a track record.

**Topic Completion by Category** — a horizontal bar chart, not a pie chart. Bars are full-width of their container, labeled left with the category name and right with the percentage in JetBrains Mono. Each bar is teal, with the unfilled portion rendered as a thin dash-pattern track. Hovering a bar shows a tooltip: `8 of 12 topics mastered`.

**Questions Solved Trend** — a sparse area chart. The line is 2px, teal. The fill below it is a very low-opacity teal gradient. Data points appear on hover as small circles. The X-axis is just dates, the Y-axis is just numbers — no gridlines, just a single base line. The space is let to breathe.

**Revision Heatmap** occupies the full width of the page. Each day is a small square — 14px × 14px with 3px gap. Zero-activity days are near-invisible `#1E222E`. Active days scale from `#0E7FA8` through `#00D4AA` based on activity count. This creates a visible "heat trace" of consistent preparation over time. Weeks you grinded show up clearly. Weeks you didn't — also clearly. The heatmap is honest.

**Interview Readiness Score** is the last widget — a single large number in DM Serif Display at 80px, centered in its card, flanked by its four contributing indicators as a horizontal row of status items. Below the score, a one-line interpretation: *You're tracking well. Keep the revision streak going.* This line updates based on actual score bands — not AI-generated encouragement, but a fixed set of honest, direct phrases.

---

## Modals & Drawers

All create/edit interactions use **slide-in drawers** (right-side, 420px, dark overlay on the left) rather than centered modals. This preserves the user's context — you always see what you're adding to. The drawer slides in over 200ms with a spring easing curve. The close button is an X in the top-right corner, plus pressing Escape always works.

Form design inside drawers follows one rule: **one decision per visual row**. Labels are above inputs, not beside them. Inputs are tall (48px) with a borderless design — only a bottom border that activates to teal on focus. Required fields show a small teal dot next to the label, not an asterisk. Error states replace the border color with amber and add a small inline message below — never a top-of-form error block.

---

## Empty States

Every page has a designed empty state — never a bare white screen.

- **Categories (empty):** *You haven't mapped your preparation yet. That's the first thing to fix.* + "+ New Category" button
- **Topics (empty):** *A category without topics is just a label. Start filling it in.*
- **Questions (empty):** *No questions logged. Start with whatever you solved today.*
- **Revisions (empty):** *Nothing due. Either you're on top of it — or you're just getting started.*
- **Interviews (empty):** *Your first mock interview will tell you more than a week of solo prep.*

All empty state copy is direct, slightly provocative, and never uses the word "yet" more than once. No illustrations. The tone assumes the user is intelligent and self-motivated — it nudges, it doesn't babysit.

---

## Interaction Principles

**Hover reveals, not hover decorates.** Actions (edit, delete, more options) are hidden until hover. This keeps the table and list views clean during reading. The reveal is instant — no delay, no fade.

**Transitions are functional.** Page transitions are a 150ms fade. Drawer slides are 200ms spring. Card expansion is 180ms ease. Nothing is animated for the sake of animation — every transition communicates state change.

**Feedback is immediate.** Every mutation (save, delete, mark reviewed) responds in under 100ms with a visual state change. A toast appears bottom-center for success. Error states are inline, not page-level.

**Keyboard-first forms.** Tab order is logical. Enter submits. Escape closes. The revision rating buttons (`E`, `M`, `H`) work as keyboard shortcuts when the revision panel is active.

---

## Color System

| Token | Value | Usage |
|---|---|---|
| `--bg-base` | `#F8F7F4` | Page background |
| `--bg-surface` | `#FFFFFF` | Cards, editor |
| `--bg-dark` | `#0F1117` | Topbar |
| `--bg-sidebar` | `#161A24` | Sidebar |
| `--bg-card-dark` | `#1A1E2B` | Category cards |
| `--accent` | `#00C4A1` | Primary accent — teal |
| `--accent-warm` | `#F5A623` | Amber — warnings, overdue |
| `--text-primary` | `#1A1A1A` | Body text |
| `--text-muted` | `#8A8784` | Secondary text, timestamps |
| `--text-on-dark` | `#F0EEE9` | Text on dark surfaces |

---

## Typography Scale

| Role | Font | Size | Weight |
|---|---|---|---|
| Display heading | DM Serif Display | 32px | 400 |
| Page title | DM Serif Display | 28px | 400 |
| Card title | DM Serif Display | 18px | 400 |
| Body | Instrument Sans | 15px | 400 |
| Label / nav | Instrument Sans | 11px | 500, tracked +0.08em |
| Data / stats | JetBrains Mono | 13–14px | 400 |
| Code / notes | JetBrains Mono | 13px | 400 |

---

*InterviewForge is designed to get out of your way. The prep is hard. The tool shouldn't be.*