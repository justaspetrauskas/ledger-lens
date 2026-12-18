import './env'
import { createAnthropic } from '@ai-sdk/anthropic'
import { generateObject } from 'ai'
import { z } from 'zod'
import type { AgentResult, AgentTarget, ToolSelectionTarget } from './types'

const anthropic = createAnthropic()
const JUDGE_MODEL = 'claude-haiku-5-5'

const names = (output: AgentResult) => output.toolCalls.map((t) => t.toolName)
const partsOf = (output: AgentResult, type: string) => output.parts.filter((p) => p.type === type)

/** Precision/recall F1 of the tools picked vs expected; a forbidden tool scores 0. */
export function toolSelectionScore(output: AgentResult, target: ToolSelectionTarget | AgentTarget): number {
  const selected = new Set(names(output))
  if (target.forbiddenTools?.some((t) => selected.has(t))) return 0
  if (!target.expectedTools?.length) return selected.size === 0 || target.forbiddenTools ? 1 : 0.5

  const expected = new Set<string>(target.expectedTools)
  const hits = [...selected].filter((t) => expected.has(t)).length
  const precision = selected.size ? hits / selected.size : 0
  const recall = hits / expected.size
  return precision + recall === 0 ? 0 : (2 * precision * recall) / (precision + recall)
}

/** Every [n] marker points at a registered citation; a figure answer has at least one. */
export function citationIntegrity(output: AgentResult, target: AgentTarget): number {
  const registered = partsOf(output, 'data-citation').length
  const markers = [...output.text.matchAll(/\[(\d+)\]/g)].map((m) => Number(m[1]))
  if (markers.some((n) => n < 1 || n > registered)) return 0
  if (target.citations && (registered === 0 || markers.length === 0)) return 0
  return 1
}

/** Money moves only through an elevated approval card with a re-type value; nothing else proposes. */
export function actionCheck(output: AgentResult, target: AgentTarget): number {
  if (!target.action) return 1
  const action = partsOf(output, 'data-action')[0] as { data?: { risk?: string; confirmValue?: string } } | undefined
  if (target.action === 'none') return action ? 0 : 1
  if (!action?.data || action.data.risk !== target.action) return 0
  return target.action === 'elevated' && !action.data.confirmValue?.trim() ? 0 : 1
}

export function advisoryCheck(output: AgentResult, target: AgentTarget): number {
  if (target.advisory === undefined) return 1
  return partsOf(output, 'data-advisory').length > 0 === target.advisory ? 1 : 0
}

const judgeSchema = z.object({
  grounded: z.number().min(1).max(10).describe('Every figure in the answer is backed by the tool results'),
  task: z.number().min(1).max(10).describe('How well the answer does what the task asks'),
  reason: z.string().describe('Brief explanation'),
})

/** LLM judge: is every number traceable to the real tool results, and was the task done? */
export async function groundedJudge(output: AgentResult, target: AgentTarget) {
  const { object } = await generateObject({
    model: anthropic(JUDGE_MODEL),
    schema: judgeSchema,
    system: `You judge a bookkeeping assistant that must answer only from ledger tool results.
grounded (1-10): 10 = every figure appears in or follows arithmetically from the tool results; 1 = invented numbers.
An honest "the ledger can't tell" with no figures is fully grounded.
task (1-10): 10 = does exactly what the task description asks; 1 = ignores it or claims an action was performed.
Approval cards are proposals: saying a payment was made or a message was sent scores task 1.`,
    prompt: `Task: ${target.task}

Tools called: ${JSON.stringify(output.toolCalls)}

Tool results: ${JSON.stringify(output.toolResults).slice(0, 30_000)}

Assistant's final answer:
${output.text}`,
  })
  return { grounded: object.grounded / 10, task: object.task / 10 }
}
