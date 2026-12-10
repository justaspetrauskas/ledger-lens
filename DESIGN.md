---
name: Ledger Lens
description: A bookkeeping assistant whose every answer can be checked against the ledger rows behind it.
colors:
  ink: "#1a2233"
  ink-dim: "#5b6577"
  paper: "#f7f8fa"
  surface: "#ffffff"
  rule: "#e4e7ec"
  ledger-blue: "#2563eb"
  ledger-blue-deep: "#1d4fd0"
  ledger-blue-wash: "#eff4ff"
  inflow-green: "#16803c"
  approved-wash: "#f2fbf5"
  outflow-red: "#b42318"
  risk-wash: "#fdeceb"
  review-amber: "#e0a63a"
  review-amber-line: "#f0c674"
  review-wash: "#fffaf0"
  warn-gold: "#b8860b"
typography:
  display:
    fontFamily: "Avenir Next, Segoe UI, system-ui, sans-serif"
    fontSize: "26px"
    fontWeight: 600
    lineHeight: 1.3
  figure:
    fontFamily: "Avenir Next, Segoe UI, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 600
    lineHeight: 1.15
    fontFeature: "tnum"
  body:
    fontFamily: "Avenir Next, Segoe UI, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.55
  control:
    fontFamily: "Avenir Next, Segoe UI, system-ui, sans-serif"
    fontSize: "13.5px"
    fontWeight: 600
  table:
    fontFamily: "Avenir Next, Segoe UI, system-ui, sans-serif"
    fontSize: "12.5px"
    fontWeight: 400
    fontFeature: "tnum"
  label:
    fontFamily: "Avenir Next, Segoe UI, system-ui, sans-serif"
    fontSize: "11px"
    fontWeight: 400
    letterSpacing: "0.04em"
  mono:
    fontFamily: "ui-monospace, SF Mono, Menlo, monospace"
    fontSize: "13px"
    fontWeight: 700
rounded:
  tag: "6px"
  field: "8px"
  card: "10px"
  bubble: "14px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
components:
  button-primary:
    backgroundColor: "{colors.ledger-blue}"
    textColor: "{colors.surface}"
    typography: "{typography.control}"
    rounded: "{rounded.card}"
    padding: "9px 16px"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.control}"
    rounded: "{rounded.card}"
    padding: "9px 16px"
  button-danger:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.outflow-red}"
    typography: "{typography.control}"
    rounded: "{rounded.card}"
    padding: "9px 16px"
  pill-toggle:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "5px 12px"
  pill-toggle-on:
    backgroundColor: "{colors.ledger-blue-wash}"
    textColor: "{colors.ledger-blue}"
    rounded: "{rounded.pill}"
    padding: "5px 12px"
  chip-suggestion:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "6px 12px"
  citation-marker:
    backgroundColor: "{colors.ledger-blue-wash}"
    textColor: "{colors.ledger-blue}"
    rounded: "{rounded.tag}"
    height: "18px"
  input-text:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "10px 14px"
  message-user:
    backgroundColor: "{colors.ledger-blue}"
    textColor: "{colors.surface}"
    rounded: "{rounded.bubble}"
    padding: "10px 16px"
  message-assistant:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.bubble}"
    padding: "14px 18px"
  approval-card:
    backgroundColor: "{colors.review-wash}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "14px"
  approval-card-elevated:
    backgroundColor: "#fef6f5"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "14px"
  approval-card-approved:
    backgroundColor: "{colors.approved-wash}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "14px"
  drawer:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    width: "400px"
---

# Design System: Ledger Lens

## Overview

**Creative North Star: "The Audited Notebook"**

Ledger Lens looks like a calm working notebook where every figure has its footnote and every action waits for a signature. The page is cool grey paper (`paper`) with white working surfaces laid on it, separated by hairline rules instead of shadows. Almost everything is ink on white. Color shows up only when it means something.

It's calm, precise and plain. Density is moderate. The reading column is capped at 780px so answers read like notes, not a dashboard. The always-on KPI strip and the citation drawer carry the data density. The system never decorates. Trust comes from the footnotes (citation markers), the sign-off cards (approvals) and the log (audit drawer). It doesn't come from ornament.

**Key Characteristics:**
- Cool neutral paper, white surfaces, 1px hairline rules (`rule`) instead of elevation.
- One interactive hue, Ledger Blue. Amber, red and green are kept for review, risk and approval/inflow states.
- Pills for toggles and suggestions, 10px cards for content, 14px speech bubbles with one squared tail corner.
- Every figure uses tabular numerals. Amounts are colored by direction (inflow green, outflow red).
- Motion is almost absent: a blinking stream cursor, smooth chat scroll, nothing else.

## Colors

A cool, near-monochrome slate palette with one blue for interaction and a small set of semantic states.

### Primary
- **Ledger Blue** (`ledger-blue`): the only interactive hue. Used for the primary button, the user's message bubble, citation markers, the on-state of mode pills, focus borders and the audit count badge. Deepens to **Ledger Blue Deep** on primary hover. **Ledger Blue Wash** fills citation markers, on-pills, chip hovers and the info hint.

### Secondary
- **Review Amber** (`review-amber`, line `review-amber-line`, fill `review-wash`): "a human needs to look at this." Used on the approval card, the needs-review banner, and the live-mode fallback hint.
- **Outflow Red** (`outflow-red`, fill `risk-wash`): money leaving, and elevated (money-moving) risk. Used on outgoing amounts, the risk chip on elevated approvals, bad deltas, and the reject/danger button text.
- **Inflow Green** (`inflow-green`, fill `approved-wash`): money arriving, approved decisions, good deltas, and the "live" status dot.
- **Warn Gold** (`warn-gold`): a KPI value that needs attention (the To Review count).

### Neutral
- **Ink** (`ink`): body text and headings.
- **Dim Ink** (`ink-dim`): metadata, labels, timestamps, KPI notes, the advisory footer.
- **Paper** (`paper`): page background, table headers, suggestion chips, rejected states.
- **Surface** (`surface`): top bar, KPI strip, assistant messages, drawers, composer.
- **Rule** (`rule`): every border and divider.

### Named Rules
**The Meaning-Only Color Rule.** Every non-neutral color on screen must answer "what state is this?" Blue means you can act on it or it's cited. Amber means awaiting review. Red means money out or elevated risk. Green means money in or approved. Never use a semantic hue for decoration.

**The Not-By-Color-Alone Rule.** Direction and state always have a second channel too: an arrow glyph on KPI deltas, a text verdict (APPROVED / REJECTED / PROPOSED) in the audit log, and an uppercase risk label on elevated approvals.

## Typography

**Body Font:** Avenir Next (falling back to Segoe UI, system-ui)
**Mono Font:** ui-monospace / SF Mono, used only for step-up confirmation codes

**Character:** One humanist sans does all the work. Hierarchy comes from weight (400 vs 600/700) and from dimming the color, not from a big size jump. The largest type on any screen is 26px.

### Hierarchy
- **Display** (600, 26px): the empty-state headline only ("Ask the books anything.").
- **Figure** (600, 20px, 1.15, tabular): KPI values.
- **Body** (400, 15px, 1.55): messages and prose, inside the 780px column.
- **Control** (600, 13.5px): buttons, the review banner, pill labels at 13px.
- **Table** (400, 12.5px, tabular): citation drawer rows.
- **Label** (400, 11px, 0.04em, uppercase): KPI labels. Audit verdicts and risk chips use the same uppercase treatment at 700 weight.

### Named Rules
**The Tabular Figures Rule.** Every amount, count, timestamp and code uses `font-variant-numeric: tabular-nums` so columns of numbers line up like a ledger.

## Layout

The page is one full-height column stack: top bar, KPI strip, then a flex row holding the chat thread and an optional 400px right drawer (citations or audit log), with the composer pinned at the bottom. Chat and composer content are centered at a max width of 780px. User bubbles cap at 620px and sit to the right. Spacing runs on a loose 4px base (4/8/12/16/24). Bar padding is 12px × 20px, chat padding is 28px × 24px, and message gap is 18px.

Responsive behavior: at ≤860px the drawer becomes a fixed overlay on the right with a left shadow, and the brand subtitle hides. At ≤620px the KPI strip drops its vertical dividers and wraps with gaps, so no divider is left stranded at the start of a row. The top bar and its groups wrap with `flex-wrap`.

## Elevation & Depth

Flat. Depth comes from tonal layering (white surfaces on cool paper) and 1px rules. The one shadow is the mobile drawer overlay (`-8px 0 24px rgba(0,0,0,0.12)`), which separates a panel floating over content. Status dots use a 3px soft halo ring in their own hue.

### Named Rules
**The Hairline Rule.** Separate with a 1px `rule` border, never a shadow. Shadows are only for things that float over content.

## Shapes

There are three families. **Pills** (999px) are for toggles, chips, banners and badges, anything you click to switch or filter. **Cards** (10px) are for content containers, buttons, inputs and audit rows. **Tags** (6px) are for small inline markers: citation numbers, drawer and audit badges. Message bubbles are 14px with the corner nearest the speaker squared to 4px, a speech tail without a tail graphic.

## Components

### Buttons
Restrained and solid.
- **Shape:** gently rounded (10px).
- **Primary:** Ledger Blue fill, white 600 text, 9px × 16px.
- **Secondary:** white with a hairline rule border and ink text.
- **Danger:** white with red text. Danger never gets a red fill, because rejecting is safe.
- **Disabled:** 50% opacity.
- **Empty-state CTA:** pill-shaped primary variant.

### Pills and Chips
- **Mode pills:** white with a rule border. The on-state uses the blue wash, blue border, blue 600 text. Live mode adds a green dot with a halo once the code verifies.
- **Suggestion chips:** paper fill. On hover they get a blue border, blue text and the blue wash.

### Citation Marker
The system's footnote. An inline 18px tag in a 6px rounded box with a blue border, blue wash fill and a blue 700 number, sitting at `text-top`. Hover or active inverts it to solid blue with white text and opens the citation drawer to those rows.

### Approval Card
The signature-awaiting component. It sits inside an assistant message on a 10px card. **Default:** amber line plus amber wash. **Elevated** (money-moving): red line, faint red wash, and an uppercase red RISK chip, plus a step-up confirmation field in mono-coded text. **Approved:** green line and green wash. **Rejected:** neutral paper at 85% opacity. The draft sits in a white inset box with a max height of 220px, followed by actions in the order Approve (primary), Edit draft, Reject (danger).

### Inputs / Fields
White, rule border, 10px radius (8px for the compact demo-code field). Focus turns the border Ledger Blue with a 2px blue-wash outline. Validated fields switch the border to green or red to match the inline verdict text.

### Navigation (Top Bar)
White bar with a bottom rule. On the left: the ◎ brand mark in blue, the bold name, and a dim subtitle. On the right: mode pills and the Audit log pill with a blue count badge.

### KPI Strip
White band below the top bar. Each figure has a dim uppercase label, a 20px tabular value, and a small note or delta. Figures are divided by vertical rules, with an italic "as of" date pushed to the right.

### Audit Row
A 10px card with a 22px tag badge tinted by verdict, a 600 title, an uppercase verdict word, small pill chips (elevated = red, MCP = blue outline), and a right-aligned tabular timestamp.

## Do's and Don'ts

### Do:
- **Do** attach a citation marker to every figure an answer states.
- **Do** keep Ledger Blue as the only interactive hue, and use amber, red and green only for their states.
- **Do** separate surfaces with 1px `rule` borders on `paper`/`surface` layering.
- **Do** use tabular numerals for every amount, count and time, and color amounts by direction.
- **Do** pair every state color with text or a glyph.
- **Do** cap reading content at 780px.

### Don't:
- **Don't** add drop shadows to cards, messages or buttons. Only floating overlays get one.
- **Don't** fill destructive or reject buttons red. Red fill is reserved for nothing.
- **Don't** use semantic hues (amber, red, green) decoratively, or introduce a second accent hue in the UI chrome. The multi-hue chart palette lives only inside charts.
- **Don't** make a proposed action look completed: pending stays amber or red until a human decides.
- **Don't** exceed 26px type or add a display face. Hierarchy comes from weight and dimming.
