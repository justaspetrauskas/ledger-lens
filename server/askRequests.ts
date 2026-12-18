import { z } from 'zod'
import type { AgentTurn } from './agent/run'

const partSchema = z.object({ type: z.string(), text: z.string().optional() })

const messageSchema = z.object({
  role: z.enum(['system', 'user', 'assistant']),
  parts: z.array(partSchema),
})

export const askBodySchema = z.object({
  messages: z.array(messageSchema).min(1).max(50),
  mode: z.enum(['scripted', 'live']),
  code: z.string().trim().default(''),
  qaId: z.string().optional(),
})

type Message = z.infer<typeof messageSchema>

const textOf = (m: Message) => m.parts.map((p) => (p.type === 'text' ? (p.text ?? '') : '')).join('')

export function toTurns(messages: Message[]): { question: string; history: AgentTurn[] } {
  const question = textOf(messages[messages.length - 1]).trim()
  const history = messages
    .slice(0, -1)
    .filter((m): m is Message & { role: 'user' | 'assistant' } => m.role !== 'system')
    .map((m) => ({ role: m.role, text: textOf(m) }))
    .filter((t) => t.text)
  return { question, history }
}