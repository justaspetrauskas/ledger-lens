import type { AnthropicProvider, AnthropicProviderOptions } from '@ai-sdk/anthropic'
import { isStepCount, streamText, type ModelMessage } from 'ai'
import { SYSTEM_PROMPT } from './system/prompt'
import { buildTools } from './tools'
import type { DataWriter } from './tools/types'

export const MODEL = 'claude-sonnet-5'
export const MAX_STEPS = 8

export interface AgentTurn {
  role: 'user' | 'assistant'
  text: string
}

export interface AgentOptions {
  writer: DataWriter
  abortSignal?: AbortSignal
  onStepUsage?: (tokens: number) => void
  model?: string
  maxSteps?: number
}

export const toMessages = (history: AgentTurn[], question: string): ModelMessage[] => [
  ...history.map((t): ModelMessage => ({ role: t.role, content: t.text })),
  { role: 'user', content: question },
]

// One settings object for the live stream and the evals, so evals test exactly what ships.
// The loop itself is the SDK's (stopWhen): approval happens in the UI after the answer, not mid-loop.
export function agentSettings(anthropic: AnthropicProvider, history: AgentTurn[], question: string, opts: AgentOptions) {
  return {
    model: anthropic(opts.model ?? MODEL),
    system: SYSTEM_PROMPT,
    messages: toMessages(history, question),
    tools: buildTools(opts.writer),
    stopWhen: isStepCount(opts.maxSteps ?? MAX_STEPS),
    toolCallConcurrency: 1,
    maxOutputTokens: 8192,
    abortSignal: opts.abortSignal,
    providerOptions: {
      anthropic: { thinking: { type: 'adaptive' } } satisfies AnthropicProviderOptions,
    },
    onStepEnd: ({ usage }: { usage: { inputTokens?: number; outputTokens?: number } }) =>
      opts.onStepUsage?.((usage.inputTokens ?? 0) + (usage.outputTokens ?? 0)),
  }
}

export const runAgent = (...args: Parameters<typeof agentSettings>) => streamText(agentSettings(...args))
