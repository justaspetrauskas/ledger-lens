import { tool } from 'ai'
import { z } from 'zod'
import type { DataWriter } from './types'

// One instance per answer: the counter is what numbers the [n] markers.
export const addCitation = (writer: DataWriter) => {
  let count = 0
  return tool({
    description:
      'Register a citation the user can open to inspect the underlying ledger rows. Returns the marker number to use in your text as [n].',
    inputSchema: z.object({
      label: z.string().describe('Short description of what these rows show'),
      entry_ids: z.array(z.string()).describe('Ledger row ids, e.g. ["L-0012"]'),
    }),
    execute: async ({ label, entry_ids }) => {
      count += 1
      writer.write({ type: 'data-citation', id: `citation-${count}`, data: { label, entryIds: entry_ids } })
      return `Citation registered as [${count}].`
    },
  })
}
