// Proxy: serves the built SPA + /api/* same-origin, holds the key, gates live mode behind a demo code, and caps spend.

import { readFile } from 'node:fs/promises'
import { serve } from '@hono/node-server'
import { serveStatic } from '@hono/node-server/serve-static'
import { Hono } from 'hono'
import { createUIMessageStream, createUIMessageStreamResponse } from 'ai'
import { createAnthropic } from '@ai-sdk/anthropic'
import { MODEL } from './agent/run'
import { answerHeaders, planAnswer } from './answerPolicy'
import { liveAnswer, scriptedAnswer } from './answers'
import { askBodySchema, toTurns } from './askRequests'
import * as audit from './audit'
import * as budget from './budget'
import { handleMcpRequest } from './mcp'
import type { LedgerMessage } from '../src/lib/chatMessage'
import type { AuditEntry } from '../src/lib/types'

const apiKey = process.env.ANTHROPIC_API_KEY
const client = apiKey ? createAnthropic({ apiKey }) : null

// Demo access codes you hand out, comma-separated in env.
const CODES = new Set(
  (process.env.DEMO_ACCESS_CODES ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
)

// Optional public code, safe to reveal so a visitor can try live mode without asking; still spend-capped, surfaced via /api/status.
const PUBLIC_CODE = process.env.PUBLIC_DEMO_CODE?.trim() || null
if (PUBLIC_CODE) CODES.add(PUBLIC_CODE)

const app = new Hono()

// Live mode usable now: key set, a code configured, budget not spent.
const liveAvailable = () => !!client && CODES.size > 0 && budget.hasHeadroom()

app.get('/api/status', (c) =>
  c.json({
    available: liveAvailable(),
    remaining: budget.remainingTokens(),
    publicCode: PUBLIC_CODE,
  }),
)

// Check a code without spending budget; 503 = live mode not configured here (distinct from an invalid code).
app.post('/api/verify', async (c) => {
  const body = (await c.req.json().catch(() => null)) as { code?: string } | null
  if (!body) return c.json({ valid: false }, 400)
  if (!client || CODES.size === 0) return c.json({ valid: false, reason: 'unavailable' }, 503)
  const code = (body.code ?? '').trim()
  const valid = !!code && CODES.has(code)
  return c.json({ valid, remaining: budget.remainingTokens() }, valid ? 200 : 401)
})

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

// Shared decision log — read is public (it's the point: cross-surface visibility), write is
// web-only. 'proposed' entries come from the MCP tool in-process, not through this route.
app.get('/api/audit', (c) => c.json(audit.list()))

app.post('/api/audit', async (c) => {
  const body = (await c.req.json().catch(() => null)) as Partial<AuditEntry> | null
  if (!body) return c.json({ error: 'bad_request' }, 400)
  const { id, title, risk, decision, draftEdited } = body
  const validRisk = risk === 'standard' || risk === 'elevated'
  const validDecision = decision === 'approved' || decision === 'rejected'
  if (typeof id !== 'string' || !id || typeof title !== 'string' || !title || !validRisk || !validDecision) {
    return c.json({ error: 'bad_request' }, 400)
  }
  return c.json(audit.record({ id, title, risk, decision, draftEdited: !!draftEdited, source: 'web' }))
})

// MCP endpoint, same demo codes as the web app: `Authorization: Bearer <code>`.
app.post('/mcp', async (c) => {
  const auth = c.req.header('authorization') ?? ''
  const code = auth.startsWith('Bearer ') ? auth.slice(7).trim() : ''
  if (!code || !CODES.has(code)) return c.json({ error: 'unauthorized' }, 401)
  return handleMcpRequest(c.req.raw)
})

// Static SPA (API routes registered first win); unknown paths fall through to index.html.
app.use('/*', serveStatic({ root: './dist' }))
app.get('*', async (c) => {
  try {
    return c.html(await readFile('./dist/index.html', 'utf8'))
  } catch {
    return c.text('Client not built. Run `npm run build`.', 500)
  }
})

const port = Number(process.env.PORT ?? 8080)
serve({ fetch: app.fetch, port }, (info) => {
  console.log(
    `Ledger Lens on :${info.port} — model ${MODEL}, ` +
      `${CODES.size} access code(s), key ${client ? 'set' : 'MISSING'}`,
  )
})
