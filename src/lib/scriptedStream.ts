// Scripted mode as a UI message stream: replays a canned payload in the same chunk format the live server sends, with model-like pacing.

import type { InferUIMessageChunk } from 'ai'
import type { LedgerMessage } from './chatMessage'
import type { AssistantPayload } from './types'

type LedgerChunk = InferUIMessageChunk<LedgerMessage>

const sleep = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve) => {
    const t = setTimeout(resolve, ms)
    signal?.addEventListener('abort', () => {
      clearTimeout(t)
      resolve()
    })
  })

export function scriptedStream(payload: AssistantPayload, signal?: AbortSignal): ReadableStream<LedgerChunk> {
  const tokens = payload.answer.match(/\S+\s*/g) ?? []

  return new ReadableStream<LedgerChunk>({
    async start(controller) {
      controller.enqueue({ type: 'start' })
      payload.citations.forEach((data, i) => controller.enqueue({ type: 'data-citation', id: `citation-${i + 1}`, data }))

      await sleep(180, signal)
      controller.enqueue({ type: 'text-start', id: 'answer' })
      let i = 0
      while (i < tokens.length && !signal?.aborted) {
        const next = Math.min(i + 1 + Math.floor(Math.random() * 3), tokens.length)
        controller.enqueue({ type: 'text-delta', id: 'answer', delta: tokens.slice(i, next).join('') })
        i = next
        await sleep(24 + Math.random() * 56, signal)
      }
      controller.enqueue({ type: 'text-end', id: 'answer' })

      if (!signal?.aborted) {
        if (payload.chart) controller.enqueue({ type: 'data-chart', id: 'chart', data: payload.chart })
        if (payload.action) controller.enqueue({ type: 'data-action', id: 'action', data: payload.action })
        if (payload.advisory) controller.enqueue({ type: 'data-advisory', id: 'advisory', data: true })
      }
      controller.enqueue({ type: 'finish' })
      controller.close()
    },
  })
}
