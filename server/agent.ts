// Server-side agent on the Vercel AI SDK: system prompt, Zod tools and one streamText call, reusing the same ledgerQuery engine as scripted mode.

import type { AnthropicProvider, AnthropicProviderOptions } from '@ai-sdk/anthropic'
import { isStepCount, streamText, tool, type ModelMessage } from 'ai'
import { z } from 'zod'
import { CATEGORIES, MONTHS } from '../src/data/ledger'
import { categoryTotals, filterEntries, monthlyTotals } from '../src/lib/ledgerQuery'
import type { AssistantPayload, ChartSpec, CitationDef, ProposedAction } from '../src/lib/types'
import { filterShape, proposeActionShape, toFilter } from './ledgerSchemas'

const MODEL = 'claude-sonnet-5'
const MAX_STEPS = 8

export const AGENT_MODEL = MODEL

const SYSTEM = `You are Ledger Lens, an assistant that answers questions about the
bookkeeping of Nordhavn Roastery ApS (a fictional Danish coffee roastery) strictly
from its ledger data, which you access through the query_ledger tool.

Data coverage: ${MONTHS[0]} to ${MONTHS[MONTHS.length - 1]}. Categories: ${CATEGORIES.join(', ')}.
Amounts are DKK; positive = money in, negative = money out.

Rules:
- Every factual claim must come from query_ledger results. Never invent numbers.
- If the ledger cannot answer the question — it tracks cash movements by category
  only, so it has no VAT/tax breakdown, no budgets or forecasts, and nothing
  outside the coverage window — say so plainly and explain what data would be
  needed. Never estimate or fabricate a figure the ledger does not support; a
  confidently-wrong number is worse than an honest "I can't tell from this."
- Moving money or any high-impact action must be proposed via propose_action for
  explicit human approval, never presented as done. For anything that moves money,
  set risk to "elevated" and confirmValue to the exact amount the user must re-type
  to authorize. Describe the action as pending sign-off, never as completed.
- Cite sources: after querying, call add_citation for the rows backing each claim,
  and put the matching marker [1], [2], … in your text at the claim it supports.
  Citation numbers follow the order of your add_citation calls, starting at 1.
- When a chart would help (trends, breakdowns, comparisons), call render_chart once
  with the aggregated data.
- If your answer is interpretive — analysis, a judgment, or a recommendation rather
  than a plain figure lookup — call flag_advisory once so the UI shows a quiet
  "not financial advice" footer.
- Keep answers short and decision-oriented. Use **bold** for the key numbers.
- Markdown subset: paragraphs, "- " lists, **bold**, [n] markers. Nothing else.`

const chartSchema = z.object({
  type: z.enum(['line', 'bar', 'donut']),
  title: z.string(),
  labels: z.array(z.string()),
  series: z.array(z.object({ name: z.string(), data: z.array(z.number()) })),
})

interface TurnState {
  citations: CitationDef[]
  chart?: ChartSpec
  action?: ProposedAction
  advisory: boolean
}

function buildTools(state: TurnState) {
  return {
    query_ledger: tool({
      description:
        'Query the bookkeeping ledger. Filter by category, counterparty, month range and minimum absolute amount; optionally aggregate. Returns JSON. Use aggregate="monthly_totals" for time series, "category_totals" for spend breakdowns, "none" for raw rows (capped at 50).',
      inputSchema: z.object({
        ...filterShape,
        aggregate: z.enum(['none', 'monthly_totals', 'category_totals']).optional(),
      }),
      execute: async (input) => {
        if (input.aggregate === 'monthly_totals') return monthlyTotals(toFilter(input))
        if (input.aggregate === 'category_totals') {
          return categoryTotals(input.from_month ?? MONTHS[0], input.to_month ?? MONTHS[MONTHS.length - 1])
        }
        const rows = filterEntries(toFilter(input)).slice(0, 50)
        return { count: rows.length, rows }
      },
    }),

    render_chart: tool({
      description: 'Render a chart in the UI. Call at most once per answer, with data you obtained from query_ledger.',
      inputSchema: chartSchema,
      execute: async (chart) => {
        state.chart = chart
        return 'Chart rendered.'
      },
    }),

    add_citation: tool({
      description:
        'Register a citation the user can open to inspect the underlying ledger rows. Returns the marker number to use in your text as [n].',
      inputSchema: z.object({
        label: z.string().describe('Short description of what these rows show'),
        entry_ids: z.array(z.string()).describe('Ledger row ids, e.g. ["L-0012"]'),
      }),
      execute: async ({ label, entry_ids }) => {
        state.citations.push({ label, entryIds: entry_ids })
        return `Citation registered as [${state.citations.length}].`
      },
    }),

    flag_advisory: tool({
      description:
        'Flag this answer as interpretive — analysis, a judgment, or a recommendation rather than a plain figure lookup. Renders a quiet "not financial advice" footer. Call at most once, only when the answer goes beyond reporting figures.',
      inputSchema: z.object({}),
      execute: async () => {
        state.advisory = true
        return 'Advisory footer added.'
      },
    }),

    propose_action: tool({
      description:
        'Propose a high-impact action (sending a message, moving money) for explicit human approval. Never performed automatically — it renders an approval card the human must sign off before anything happens. For anything that moves money, set risk to "elevated" and confirmValue to the exact string the human must re-type to authorize (e.g. the amount). Call at most once.',
      inputSchema: z.object({
        ...proposeActionShape,
        confirmValue: z
          .string()
          .optional()
          .describe('For elevated actions: the exact string the human must re-type to authorize, e.g. the amount'),
      }),
      execute: async ({ title, description, draft, risk, confirmValue }) => {
        if (risk === 'elevated') {
          if (!confirmValue?.trim()) {
            throw new Error('An elevated action needs a non-empty confirmValue. Call propose_action again with one.')
          }
          state.action = { title, description, draft, risk, confirmValue }
        } else {
          state.action = { title, description, draft, risk: 'standard' }
        }
        return 'Action proposed — awaiting human approval.'
      },
    }),
  }
}

export interface AgentCallbacks {
  /** Called with each streamed text delta (not the accumulated string). */
  onText: (delta: string) => void
  onChart: (chart: ChartSpec) => void
  onCitation: (citation: CitationDef) => void
}

export interface AgentTurn {
  role: 'user' | 'assistant'
  text: string
}

export interface AgentResult {
  payload: AssistantPayload
  /** Token usage summed across every step, for budget accounting. */
  usage: { inputTokens: number; outputTokens: number }
}

export async function ask(
  anthropic: AnthropicProvider,
  history: AgentTurn[],
  question: string,
  cb: AgentCallbacks,
): Promise<AgentResult> {
  const messages: ModelMessage[] = [
    ...history.map((t): ModelMessage => ({ role: t.role, content: t.text })),
    { role: 'user', content: question },
  ]

  const state: TurnState = { citations: [], advisory: false }

  const result = streamText({
    model: anthropic(MODEL),
    system: SYSTEM,
    messages,
    tools: buildTools(state),
    stopWhen: isStepCount(MAX_STEPS),
    toolCallConcurrency: 1,
    maxOutputTokens: 8192,
    providerOptions: {
      anthropic: { thinking: { type: 'adaptive' } } satisfies AnthropicProviderOptions,
    },
  })

  let answer = ''
  let usage = { inputTokens: 0, outputTokens: 0 }

  for await (const part of result.fullStream) {
    switch (part.type) {
      case 'text-delta':
        answer += part.text
        cb.onText(part.text)
        break
      case 'tool-result':
        if (part.dynamic) break
        if (part.toolName === 'render_chart') cb.onChart(part.input)
        if (part.toolName === 'add_citation') cb.onCitation({ label: part.input.label, entryIds: part.input.entry_ids })
        break
      case 'finish':
        usage = {
          inputTokens: part.totalUsage.inputTokens ?? 0,
          outputTokens: part.totalUsage.outputTokens ?? 0,
        }
        break
      case 'error':
        throw part.error instanceof Error ? part.error : new Error(String(part.error))
    }
  }

  return {
    payload: {
      answer,
      citations: state.citations,
      chart: state.chart,
      action: state.action,
      advisory: state.advisory || undefined,
    },
    usage,
  }
}
