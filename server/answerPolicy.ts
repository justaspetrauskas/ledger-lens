import type { FallbackReason } from '../src/lib/chatMessage'

export type Mode = 'scripted' | 'live'

export type AnswerPlan = { kind: 'live' } | { kind: 'scripted'; reason?: FallbackReason }

export interface PolicyEnv {
  codes: Set<string>
  hasClient: boolean
  budgetOk: (code: string) => boolean
}

export function planAnswer(input: { mode: Mode; code: string }, env: PolicyEnv): AnswerPlan {
  if (input.mode === 'scripted') return { kind: 'scripted' }
  if (!env.codes.has(input.code)) return { kind: 'scripted', reason: 'unauthorized' }
  if (!env.hasClient) return { kind: 'scripted', reason: 'unavailable' }
  if (!env.budgetOk(input.code)) return { kind: 'scripted', reason: 'exhausted' }
  return { kind: 'live' }
}

export function answerHeaders(plan: AnswerPlan): Record<string, string> {
  if (plan.kind === 'live') return { 'X-Ledger-Answer': 'live' }
  return { 'X-Ledger-Answer': plan.reason ? `scripted; reason=${plan.reason}` : 'scripted' }
}