// One ChatTransport for every answer: scripted mode streams a canned payload, live mode calls /api/ask, and a failed live request falls back to the scripted payload.

import { DefaultChatTransport, type ChatTransport, type UIMessageChunk } from 'ai'
import { scriptedFallback, scriptedQAs } from '../data/scripted'
import type { LedgerMessage } from './chatMessage'
import { scriptedStream } from './scriptedStream'

export type Mode = 'scripted' | 'live'

export type LiveErrorReason = 'unauthorized' | 'exhausted' | 'unavailable' | 'bad_request' | 'network'

export class LiveError extends Error {
  reason: LiveErrorReason
  constructor(reason: LiveErrorReason, message: string) {
    super(message)
    this.name = 'LiveError'
    this.reason = reason
  }
}

function reasonForStatus(status: number): LiveErrorReason {
  if (status === 401) return 'unauthorized'
  if (status === 429) return 'exhausted'
  if (status === 503) return 'unavailable'
  if (status === 400) return 'bad_request'
  return 'network'
}

function textOf(message: LedgerMessage): string {
  return message.parts.map((p) => (p.type === 'text' ? p.text : '')).join('')
}

export interface LedgerTransportOptions {
  getMode: () => Mode
  getCode: () => string
  onFallback: (error: LiveError | null) => void
}

export class LedgerTransport implements ChatTransport<LedgerMessage> {
  private readonly opts: LedgerTransportOptions
  private readonly live: DefaultChatTransport<LedgerMessage>

  constructor(opts: LedgerTransportOptions) {
    this.opts = opts
    this.live = new DefaultChatTransport<LedgerMessage>({
      api: '/api/ask',
      prepareSendMessagesRequest: ({ messages }) => {
        const question = textOf(messages[messages.length - 1])
        const history = messages
          .slice(0, -1)
          .map((m) => ({ role: m.role, text: textOf(m) }))
          .filter((t) => (t.role === 'user' || t.role === 'assistant') && t.text)
        return { body: { code: this.opts.getCode(), question, history } }
      },
      fetch: async (input, init) => {
        let res: Response
        try {
          res = await fetch(input, init)
        } catch (err) {
          if (init?.signal?.aborted) throw err
          throw new LiveError('network', err instanceof Error ? err.message : String(err))
        }
        if (!res.ok) throw new LiveError(reasonForStatus(res.status), `Live request failed (${res.status})`)
        return res
      },
    })
  }

  async sendMessages(options: Parameters<ChatTransport<LedgerMessage>['sendMessages']>[0]): Promise<ReadableStream<UIMessageChunk>> {
    const qaId = (options.body as { qaId?: string } | undefined)?.qaId
    const fallback = scriptedQAs.find((qa) => qa.id === qaId)?.payload ?? scriptedFallback

    if (this.opts.getMode() === 'scripted') return scriptedStream(fallback, options.abortSignal)

    this.opts.onFallback(null)
    try {
      return await this.live.sendMessages(options)
    } catch (err) {
      if (!(err instanceof LiveError)) throw err
      this.opts.onFallback(err)
      return scriptedStream(fallback, options.abortSignal)
    }
  }

  async reconnectToStream(): Promise<ReadableStream<UIMessageChunk> | null> {
    return null
  }
}

export type CodeStatus = 'valid' | 'invalid' | 'unavailable'

export async function verifyCode(code: string): Promise<CodeStatus> {
  let res: Response
  try {
    res = await fetch('/api/verify', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ code }),
    })
  } catch {
    return 'unavailable'
  }
  if (res.status === 503) return 'unavailable'
  if (!res.ok) return 'invalid'
  const body = (await res.json().catch(() => null)) as { valid?: boolean } | null
  return body?.valid ? 'valid' : 'invalid'
}
