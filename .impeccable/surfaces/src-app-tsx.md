---
version: 1
slug: "src-app-tsx"
primary_target: "src/App.tsx"
related_targets: []
---

# Surface: Ledger Lens app (single screen)

Scope: the whole app screen: shell, KPI summary, chat thread, approval cards, citation and decision-log drawers, composer. Mode: Operate.
Audience and job: a bookkeeper or owner asking questions of the books, checking cited rows, signing off proposed actions. Constraints: every feature and every line of copy stays; WCAG 2.2 AA; light theme (daytime office desk work).
Must not feel like: a generic AI chat, playful or flashy, or a dense spreadsheet.

## Direction contract

THESIS: The category standard, played straight at Pennylane / Qonto craft: a calm finance workspace where the ledger, not the chat, is the subject. Refuses the floating chat-bubble app with a top bar.
OWN-WORLD: Cool neutral ground, white panels with hairline borders and a soft offset shadow; one refined indigo-blue for actions, selection and citations; green/amber/red only for state. Inter throughout, tabular figures, 8px controls, 12px panels, drawn SVG icons in one 1.5px stroke.
STORY: The visitor sees the company's position at a glance, asks or picks a question, reads an answer whose figures open their source rows, and approves or rejects anything that would act. Every decision lands in the decision log.
FIRST VIEWPORT: Left sidebar (248px): brand and tagline, nav (Assistant current; Audit log with count), mode segmented control and demo-code field at its foot. Main column: a summary panel of three figures divided by rules with the as-of date heads it, then the conversation (max 760px) and a pinned composer with suggestion chips; the primary action is Ask. Drawers open as a full-height right sheet.
FORM: canon (category standard), chosen by the user over the roll; reference products Pennylane / Qonto. seed:3292f27d480d105f
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
