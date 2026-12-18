import type { AnthropicProvider } from '@ai-sdk/anthropic'
import { toUIMessageStream, type UIMessageStreamWriter } from 'ai'
import { scriptedFallback, scriptedQAs } from '../src/data/scripted'
import type { FallbackReason, LedgerMessage } from '../src/lib/chatMessage'
import { runAgent, type AgentTurn } from './agent/run'
import * as budget from './budget'
import { scriptedStream } from './scriptedStream'

type Writer = UIMessageStreamWriter<LedgerMessage>

export function liveAnswer(
  writer: Writer,
  client: AnthropicProvider,
  code: string,
  turns: { question: string; history: AgentTurn[] },
  signal: AbortSignal,
) {
  budget.startRequest(code)
  const result = runAgent(client, turns.history, turns.question, {
    writer,
    abortSignal: signal,
    onStepUsage: budget.chargeTokens,
  })
  writer.merge(
    toUIMessageStream({
      stream: result.stream,
      sendReasoning: false,
      messageMetadata: ({ part }) => (part.type === 'start' ? { source: 'live' } : undefined),
    }),
  )
}

export function scriptedAnswer(writer: Writer, qaId: string | undefined, reason: FallbackReason | undefined, signal: AbortSignal) {
  const payload = scriptedQAs.find((qa) => qa.id === qaId)?.payload ?? scriptedFallback
  writer.merge(scriptedStream(payload, signal, { source: 'scripted', reason }))
}