---
name: Ledger Lens
description: A calm finance workspace where every answer opens onto the ledger rows behind it.
colors:
  accent: "#3550d4"
  accent-hover: "#2a42b4"
  accent-soft: "#eef1fc"
  accent-line: "#c7d0f5"
  ground: "#f7f8fa"
  sidebar: "#f1f3f6"
  surface: "#ffffff"
  subtle: "#f4f5f8"
  border: "#e3e6eb"
  border-strong: "#cdd2da"
  text: "#121722"
  text-dim: "#5a6372"
  green: "#16723f"
  green-soft: "#ebf6ef"
  green-line: "#a8d5b9"
  red: "#b8321c"
  red-soft: "#fdf1ef"
  red-line: "#efb7ad"
  amber: "#8a5200"
  amber-dot: "#df9a1b"
  amber-soft: "#fff7e8"
  amber-line: "#f0c674"
typography:
  display:
    fontFamily: "Inter, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "24px"
    fontWeight: 650
    lineHeight: 1.25
    letterSpacing: "-0.02em"
    fontFeature: "\"cv11\", \"ss01\""
  figure:
    fontFamily: "Inter, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "22px"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.02em"
    fontFeature: "\"cv11\", \"ss01\", \"tnum\""
  headline:
    fontFamily: "Inter, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "16px"
    fontWeight: 600
    lineHeight: 1.45
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Inter, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "15px"
    fontWeight: 600
    lineHeight: 1.5
  body:
    fontFamily: "Inter, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.6
  ui:
    fontFamily: "Inter, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.5
  control:
    fontFamily: "Inter, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "13.5px"
    fontWeight: 600
    lineHeight: 1.5
  label:
    fontFamily: "Inter, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "12px"
    fontWeight: 500
    lineHeight: 1.45
rounded:
  tag: "6px"
  control: "8px"
  panel: "12px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "20px"
  2xl: "24px"
  gutter: "28px"
components:
  button-default:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    typography: "{typography.control}"
    rounded: "{rounded.control}"
    padding: "0 14px"
    height: "36px"
  button-default-hover:
    backgroundColor: "{colors.subtle}"
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.surface}"
    typography: "{typography.control}"
    rounded: "{rounded.control}"
    padding: "0 14px"
    height: "36px"
  button-primary-hover:
    backgroundColor: "{colors.accent-hover}"
  button-danger:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.red}"
    rounded: "{rounded.control}"
    height: "36px"
  button-danger-hover:
    backgroundColor: "{colors.red-soft}"
  chip:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.pill}"
    padding: "5px 12px"
  chip-hover:
    backgroundColor: "{colors.accent-soft}"
    textColor: "{colors.accent}"
  citation:
    backgroundColor: "{colors.accent-soft}"
    textColor: "{colors.accent}"
    rounded: "{rounded.tag}"
    padding: "0 5px"
    height: "18px"
  citation-active:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.surface}"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.control}"
    padding: "0 10px"
    height: "34px"
  composer:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.panel}"
    padding: "6px"
  nav-item:
    textColor: "{colors.text-dim}"
    rounded: "{rounded.control}"
    padding: "8px 10px"
  nav-item-current:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
  panel:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.panel}"
    padding: "12px 20px 14px"
  approval-pending:
    backgroundColor: "{colors.amber-soft}"
    rounded: "{rounded.panel}"
    padding: "16px"
---

# Design System: Ledger Lens

## Overview

**Creative North Star: "The Category-Standard Finance Workspace"**

Ledger Lens is built as a finance tool, not a chat app: a fixed sidebar, a summary panel of the company's figures, a centred reading column, and full-height sheets that open onto the ledger rows behind every answer. The register is the one Pennylane and Qonto set for European finance software, played straight: cool neutral ground, white panels with hairline borders and a barely-there shadow, one refined indigo-blue for anything you can act on, and green, amber and red reserved for state. Nothing is decorative; quiet surfaces leave the figures and the decisions to carry the screen.

Density is office-desk calm: 14px interface text, 15px reading text at 1.6, a 760px column, generous 28px gutters. Inter carries everything, with tabular figures switched on per element wherever a number may sit in a column or change while you watch. Motion is short and functional: 120 to 220ms colour fades on an expo-out curve, and one slide-in for sheets. Reduced motion turns all of it off.

The ledger is the subject. The conversation is how you reach it, which is why questions are set as headings rather than bubbles, and why citations are small indigo footnote tags rather than links.

**Key Characteristics:**
- Left sidebar (248px) on a slightly darker neutral; main column capped at 760px.
- White panels, 1px hairline borders, a 1-2px ambient shadow; depth from tone first.
- One accent (indigo-blue) for actions, selection, focus and citations.
- Semantic green / amber / red only for money direction and decision state, each with a soft fill and a line tint.
- Inter throughout, `cv11` + `ss01` globally, tabular figures opt-in on numbers.
- One drawn SVG icon set: 24px grid, 1.5px stroke, round caps.

## Colors

A cool, near-white neutral system with a single indigo-blue voice and three state hues, each shipped as a triplet (ink, soft fill, line).

### Primary
- **Ledger Indigo** (`accent`): primary buttons, the brand mark, the current-nav icon, nav counts, citation tags, sort marks, the streaming cursor, links and every focus ring. Its hover is **Deep Indigo** (`accent-hover`).
- **Indigo Wash** (`accent-soft`) and **Indigo Line** (`accent-line`): the info hint, idle citation tags, chip hover and the 3px focus halo around inputs and the composer.

### Secondary (state only)
- **Inflow Green** (`green`, with `green-soft`, `green-line`): money in, an approved decision, a verified demo code, the live-mode dot.
- **Outflow Red** (`red`, with `red-soft`, `red-line`): money out, an elevated-risk action, a rejected code, the danger button.
- **Review Amber** (`amber`, with `amber-dot`, `amber-soft`, `amber-line`): items awaiting a human: the flagged-for-review banner, the pending approval card, the scripted-fallback hint, a warning KPI. `amber-dot` is a fill colour only, never text.

### Neutral
- **Cool Ground** (`ground`): the page behind the main column.
- **Sidebar Grey** (`sidebar`): the sidebar, one step darker than the ground so the shell reads without a heavy rule.
- **Panel White** (`surface`): panels, cards, drawers, inputs, the current nav item.
- **Subtle Fill** (`subtle`): table header rows, default-button hover, rejected states.
- **Hairline** (`border`) and **Firm Hairline** (`border-strong`): panel and row dividers; control outlines.
- **Ink** (`text`) and **Muted Ink** (`text-dim`): primary text; labels, notes, meta, idle nav.

### Named Rules
**The One Voice Rule.** Indigo is the only accent. If it is indigo, it is clickable, selected, focused or a citation. Nothing else gets a hue unless it reports state.

**The State Triplet Rule.** Every state colour appears as ink on its own soft fill with its own line tint (`green` / `green-soft` / `green-line`). Never put a state ink on a different state's fill.

**The Direction Is Not Colour Alone Rule.** Every red or green figure carries a drawn arrow or a sign as well; a KPI delta is coloured by whether the move is good, and its arrow states the direction.

## Typography

**Display Font:** Inter (self-hosted variable, 100-900, with system-ui fallback)
**Body Font:** Inter
**Label/Mono Font:** Inter; no mono face in the system.

**Character:** One family, worked through weight (400 / 500 / 600 / 650) and tight negative tracking at the larger sizes. The `cv11` and `ss01` alternates are on globally for the open digits and single-storey forms; tabular figures are switched on wherever numbers align or update.

### Hierarchy
- **Display** (650, 24px, 1.25, -0.02em): the empty-state heading only; balanced wrap.
- **Figure** (600, 22px, 1.25, -0.02em, tabular): KPI values in the summary panel; 19px below 640px.
- **Headline** (600, 16px, 1.45, -0.01em): the user's question, set as a heading that opens each exchange.
- **Title** (600, 15px): drawer titles, approval-card titles, the brand name (15px / 650).
- **Body** (400, 15px, 1.6): assistant answers and empty-state copy, max 72ch per paragraph.
- **UI** (400, 14px, 1.5): the base size for nav, controls and table cells (13px in dense tables).
- **Control** (600, 13.5px): button labels, the review banner, audit titles.
- **Label** (500, 12-12.5px, Muted Ink): KPI labels, as-of line, table headers (600), meta, notes. Sentence case.

### Named Rules
**The Tabular Figures Rule.** Any number that sits in a column, a KPI, a date cell, a badge or a count sets `font-variant-numeric: tabular-nums`. Prose numbers do not.

**The Sentence Case Rule.** Labels, headers and buttons are sentence case at their natural tracking. No uppercase label styles exist in the system.

## Layout

A two-pane application shell. The sidebar (248px, 20px x 14px padding, 24px section gap) holds the brand, the nav and, pinned to its foot, the mode segmented control and demo-code field. The workspace takes the rest: a summary panel 20px from the top, the scrolling conversation, and a pinned composer, all capped at 760px and centred with 28px gutters. Drawers open as a full-height right sheet (`clamp(440px, 38vw, 580px)`) beside the main column rather than over it.

Spacing steps through 4, 8, 12, 16, 20, 24 and 28px; 6px and 10px appear inside controls. Exchanges are separated by a 28px gap and a hairline above each question. The scrolling conversation fades out over its top 24px and bottom 20px (a mask, not a fill) so prose never slices against the summary panel or composer.

Responsive behaviour:
- **≤900px:** the sidebar folds into a wrapping top bar (tagline hidden, nav horizontal, mode controls right-aligned); drawers become fixed overlays up to 440px wide; gutters drop to 14px.
- **≤640px:** KPI dividers drop and figures shrink to 19px; suggestion chips become a single horizontally scrolling row; one review-table column hides.
- **≤560px:** nav icons hide, the mode controls take the full width, and the composer shows its help line.

## Elevation & Depth

Depth comes from tone first (ground, sidebar, white panel) and hairlines second. Shadows are soft, low and ambient, and they confirm a layer rather than create one.

### Shadow Vocabulary
- **Resting** (`box-shadow: 0 1px 2px rgba(16, 24, 40, 0.05)`): panels, buttons, the current nav item and the active segment (paired with a 1px `border` ring).
- **Raised** (`box-shadow: 0 4px 12px -2px rgba(16, 24, 40, 0.08), 0 2px 4px -2px rgba(16, 24, 40, 0.04)`): the composer only, the one element that floats over scrolling content.
- **Sheet** (`box-shadow: -12px 0 32px -8px rgba(16, 24, 40, 0.14)`): the left edge of a drawer.
- **Focus halo** (`0 0 0 3px` `accent-soft`): added beside an `accent` border on focused inputs, the composer and the draft editor.

### Named Rules
**The Hairline First Rule.** A new container gets a 1px `border` before it gets a shadow, and never more than the Resting shadow unless it floats over scrolling content.

## Shapes

Three radii, chosen by what the thing is, not how big it is: **tags** (6px) for citations, badges and segments; **controls** (8px) for buttons, inputs, nav items, hints, chart and audit cards; **panels** (12px) for the summary panel, review panel, approval card and composer. Fully rounded pills (999px) are reserved for counts, chips, risk tags and status dots. Corners are never mixed within one element, and nothing is sharp-cornered.

## Components

### Buttons
Quiet and solid: white with a firm hairline at rest, indigo only for the one primary action.
- **Shape:** control radius (8px), 36px tall, 14px side padding, 600 weight at 13.5px.
- **Default:** `surface` fill, `border-strong` outline, Resting shadow; hover fills `subtle`.
- **Primary:** `accent` fill and border, white text; hover `accent-hover`. One per decision (Ask, Approve).
- **Danger:** default shape with `red` text; hover takes `red-soft` fill and `red-line` border (Reject).
- **Press / disabled:** a 0.5px downward nudge on press; 45% opacity when disabled.
- **Focus:** global 2px `accent` outline at 2px offset.

### Chips
- **Style:** pill, white fill, `border` outline, 13px text; suggestion questions above the composer.
- **State:** hover turns the chip indigo (`accent-soft` fill, `accent-line` border, `accent` text); disabled at 50% while a reply streams.

### Cards / Containers
- **Corner Style:** panel radius (12px) for primary containers, control radius (8px) for nested cards.
- **Background:** `surface` on the ground; `subtle` for header rows.
- **Shadow Strategy:** Resting only (see Elevation).
- **Border:** 1px `border`.
- **Internal Padding:** 12-16px; summary panel 12px x 20px.

### Inputs / Fields
- **Style:** `surface` fill, 1px `border-strong`, control radius, 34-38px tall, tabular figures.
- **Focus:** border turns `accent` and gains the 3px `accent-soft` halo; no outline.
- **Validation:** the border goes `green` or `red`, with a status line below that pairs an icon with the word.

### Navigation
Sidebar items are 14px / 500 in Muted Ink with an icon, 8px x 10px padding and control radius. Hover lays a 5% ink wash. The current item becomes a white raised tab (Resting shadow plus a hairline ring) with its icon in indigo. Counts sit right-aligned in an indigo pill. Below 900px the list runs horizontally in the top bar.

### Segmented Control
A 3px-padded track in 6% ink, with two equal segments at tag radius. The selected segment is the same white raised tab as the current nav item. Used for Demo / Live mode.

### Summary Panel
The always-on financial header: a white panel with the as-of date as a ruled heading line, then three figures divided by vertical hairlines (24px either side). Each figure stacks label, Figure-size value and a note or delta. A warning value turns `amber`.

### Citation Tag
A footnote that opens its rows: an 18px-tall indigo tag inline in the answer text (11px / 650, tabular), `accent-soft` with `accent-line` at rest, solid `accent` with white text when hovered or when its drawer is open.

### Approval Card
Nothing acts until a human decides. A panel-radius card tinted by state: amber pending, red elevated, green approved, `subtle` rejected. A 28px round icon badge in the state ink, the title and a risk pill head it, then a translucent white draft well, then Approve (primary) and Reject (danger). Elevated actions add a step-up field that asks for the value to be re-typed.

### Drawer (Sheet)
A full-height right sheet with the Sheet shadow and a 220ms slide-and-fade in. Its header carries an indigo number badge, a 15px title and tabular meta; its body is a sticky-header table (sortable 12px / 600 headers on `subtle`) or the decision log, whose rows are 8px-radius cards with a round state badge, verdict, chips and a right-aligned time.

## Do's and Don'ts

### Do:
- **Do** use `accent` for exactly the things you can act on, select, focus or cite; give state its own triplet.
- **Do** set `tabular-nums` on every figure, count, date cell and badge.
- **Do** pair every green or red amount with a sign or a drawn arrow from the shared icon set.
- **Do** draw icons from the one 24px, 1.5px-stroke, round-cap set, sized 12-18px in `currentColor`.
- **Do** keep reading content inside the 760px column, with paragraphs no wider than 72ch.
- **Do** keep transitions between 120 and 220ms on `cubic-bezier(0.22, 1, 0.36, 1)`, colour and opacity only, with the reduced-motion kill switch intact.

### Don't:
- **Don't** set the conversation in chat bubbles or float it under a top bar; questions are headings and the ledger is the subject.
- **Don't** introduce a second accent hue or a gradient fill; the chart series palette stays inside charts (the conversation's scroll-edge mask fade is not a fill).
- **Don't** use Unicode glyphs or emoji as icons.
- **Don't** stack shadows heavier than Raised or use hard, unblurred offset shadows.
- **Don't** use `amber-dot` as text colour; amber text is `amber`.
- **Don't** add uppercase label styles or a second typeface.
