import { useEffect, useRef, useState } from 'react'
import { useChat } from '@ai-sdk/react'
import { DefaultChatTransport } from 'ai'
import type { LedgerMessage, Mode } from '../lib/chatMessage'

// The server decides live vs scripted; the browser only sends the mode, the code and the text of each message.
export function useLedgerChat(mode: Mode, accessCode: string) {
  // The transport is created once; refs let its body function read the current mode and code at send time.
  const modeRef = useRef(mode)
  const codeRef = useRef(accessCode)
  useEffect(() => {
    modeRef.current = mode
    codeRef.current = accessCode
  }, [mode, accessCode])

  const [transport] = useState(
    () =>
      new DefaultChatTransport<LedgerMessage>({
        api: '/api/ask',
        body: () => ({ mode: modeRef.current, code: codeRef.current }),
        prepareSendMessagesRequest: ({ messages, body }) => ({
          body: {
            ...body,
            messages: messages.map((m) => ({ role: m.role, parts: m.parts.filter((p) => p.type === 'text') })),
          },
        }),
      }),
  )

  const chat = useChat<LedgerMessage>({ transport })
  const busy = chat.status === 'submitted' || chat.status === 'streaming'

  // qaId lets the server pick the matching scripted answer.
  const ask = (question: string, qaId?: string) => {
    if (busy) return
    void chat.sendMessage({ text: question }, qaId ? { body: { qaId } } : undefined)
  }

  return { ...chat, busy, ask }
}
