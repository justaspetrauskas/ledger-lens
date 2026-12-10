# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Design for a small-business owner or bookkeeper using it as a real daily tool. They ask questions about their company's books, check the answers against the source rows, and sign off on anything that would actually do something. The portfolio audience (engineers reading the architecture) stays implicit. The product should hold up as a credible bookkeeping tool first.

## Product Purpose

A chat assistant over a company's ledger whose answers you can check. Answers stream in. Numbers come with clickable citations that open the exact ledger rows behind them. Charts are generated when they help. Any action with a side effect pauses for human approval. Success means the user trusts an answer because they can verify it, not because the assistant sounds sure.

## Positioning

The trust layer is the product and the chat box is just how you reach it. That layer covers citations back to source rows for every claim, risk-tiered approval before any side effect, a shared server-side decision log, an advisory disclaimer on interpretive answers, and honest refusal when the data can't answer. The same patterns carry over to MCP clients. Proposals raised from outside the app are visible everywhere but can only be acted on in the web app.

## Operating Context

- Single-page web app: top bar, KPI strip, chat thread, composer, citation drawer, audit/decision drawer.
- Two modes. **Scripted** needs no key and answers prepared questions from real data. **Live** is gated by a demo code and spend-capped, and falls back to scripted answers when the budget runs out.
- MCP endpoint (`/mcp`) exposes the same ledger to Claude Code / Desktop / claude.ai. `propose_action` only logs a pending proposal, which appears in the app's decision log marked **MCP**.

## Capabilities and Constraints

- Read-only over the ledger. Nothing ever executes: approving a proposal writes an audit entry and that's all.
- The audit log is in memory on the server and is lost on redeploy. There is no database.
- Data: ~1,400 deterministic fictional rows (`scripts/generate-ledger.mjs`) for *Nordhavn Roastery ApS*, a made-up Copenhagen coffee roastery. Amounts are DKK, formatted `da-DK`.
- Stack: React 19, TypeScript, TanStack Table & Query, ApexCharts, Hono, Vercel AI SDK + Anthropic, MCP TS SDK, Vite. Ships as one container.
- Hobby project: anything recurring must be free or near-free.

## Brand Commitments

- Name: Ledger Lens.
- The Danish roastery setting is flavour that makes the fictional books feel real. It does not target the Nordic market.
- Voice (from README): plain, direct, unhyped.
- Look: the category standard for finance software, done well rather than reinvented. Chosen by the user on 2026-12-10 over a rolled alternative, with Pennylane and Qonto setting the bar for craft.

## Evidence on Hand

- The generated ledger, with planted stories (e.g. an invoice paid twice).
- README, plus vault notes at `/Users/justas/Documents/IdeaVault/skylab/projects/ledger-lens/`.
- Absent: real customers, testimonials, usage metrics. All companies and transactions are fictional and must stay labeled as such. Do not fabricate any of these.

## Product Principles

1. Every number can be traced to rows. An uncited figure is a defect.
2. Proposing an action and doing it are different things, and the UI never blurs them.
3. Say what's interpretation and what's lookup. Refuse honestly rather than guess.
4. One source of truth: one query engine and one decision log, shared across every surface.

## Accessibility & Inclusion

WCAG 2.2 AA: keyboard-complete, AA contrast, reduced motion respected.
