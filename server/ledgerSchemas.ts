// Zod input shapes shared by the live agent's tools and the MCP server, so both surfaces validate the same inputs.

import { z } from 'zod'
import { CATEGORIES } from '../src/data/ledger'
import type { LedgerFilter } from '../src/lib/ledgerQuery'

export const filterShape = {
  category: z.enum(CATEGORIES).optional(),
  counterparty: z.string().optional(),
  from_month: z.string().optional().describe('yyyy-mm inclusive'),
  to_month: z.string().optional().describe('yyyy-mm inclusive'),
  min_abs_amount: z.number().optional(),
}

export type FilterInput = z.infer<z.ZodObject<typeof filterShape>>

export function toFilter(input: FilterInput): LedgerFilter {
  return {
    category: input.category,
    counterparty: input.counterparty,
    fromMonth: input.from_month,
    toMonth: input.to_month,
    minAbsAmount: input.min_abs_amount,
  }
}

export const proposeActionShape = {
  title: z.string().describe('Short action title shown on the approval card'),
  description: z.string().describe('One line explaining what will happen once approved'),
  draft: z.string().describe('The editable draft the human reviews — message body or payment instruction'),
  risk: z.enum(['standard', 'elevated']).optional().describe('elevated = moves money'),
}
