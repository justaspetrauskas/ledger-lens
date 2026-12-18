import { tool } from 'ai'
import { z } from 'zod'
import { proposeActionShape } from '../../ledgerSchema'
import type { DataWriter } from './types'

export const proposeAction = (writer: DataWriter) =>
  tool({
    description:
      'Propose a high-impact action (sending a message, moving money) for explicit human approval. Never performed automatically — it renders an approval card the human must sign off before anything happens. For anything that moves money, set risk to "elevated" and confirmValue to the exact string the human must re-type to authorize (e.g. the amount). Call at most once.',
    inputSchema: z.object({
      ...proposeActionShape,
      confirmValue: z
        .string()
        .optional()
        .describe('For elevated actions: the exact string the human must re-type to authorize, e.g. the amount'),
    }),
    execute: async ({ title, description, draft, risk, confirmValue }) => {
      if (risk === 'elevated' && !confirmValue?.trim()) {
        throw new Error('An elevated action needs a non-empty confirmValue. Call propose_action again with one.')
      }
      writer.write({
        type: 'data-action',
        id: 'action',
        data:
          risk === 'elevated'
            ? { title, description, draft, risk, confirmValue: confirmValue! }
            : { title, description, draft, risk: 'standard' },
      })
      return 'Action proposed — awaiting human approval.'
    },
  })
