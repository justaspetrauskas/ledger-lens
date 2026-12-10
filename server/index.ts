import { Hono } from 'hono'
import { createUIMessageStream, createUIMessageStreamResponse } from 'ai'
import { createAnthropic } from '@ai-sdk/anthropic'
import { answerHeaders, planAnswer } from './answerPolicy'
import { liveAnswer, scriptedAnswer } from './answers'
import { askBodySchema, toTurns } from './askRequests'
import * as budget from './budget'
import type { LedgerMessage } from '../src/lib/chatMessage'

const apiKey = process.env.ANTHROPIC_API_KEY
const client = apiKey ? createAnthropic({ apiKey }) : null

const CODES = new Set(
  (process.env.DEMO_ACCESS_CODES ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
)

const app = new Hono()

app.post('/api/ask', async (c) => {
  const parsed = askBodySchema.safeParse(await c.req.json().catch(() => null))
  if (!parsed.success) return c.json({ error: 'bad_request' }, 400)
  const body = parsed.data

  const turns = toTurns(body.messages)
  if (!turns.question) return c.json({ error: 'bad_request' }, 400)

  const plan = planAnswer(body, { codes: CODES, hasClient: !!client, budgetOk: budget.check })
  console.info(JSON.stringify({ event: 'ask', mode: body.mode, ...plan }))

  const stream = createUIMessageStream<LedgerMessage>({
    execute: ({ writer }) => {
      if (plan.kind === 'live' && client) liveAnswer(writer, client, body.code, turns, c.req.raw.signal)
      else scriptedAnswer(writer, body.qaId, plan.kind === 'scripted' ? plan.reason : undefined, c.req.raw.signal)
    },
    onError: (err) => (err instanceof Error ? err.message : String(err)),
  })

  return createUIMessageStreamResponse({ stream, headers: answerHeaders(plan) })
})