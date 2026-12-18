import { tool } from 'ai'
import { z } from 'zod'
import { MONTHS } from '../../../src/data/ledger'
import { categoryTotals, filterEntries, monthlyTotals } from '../../../src/lib/ledgerQuery'
import { filterShape, toFilter } from '../../ledgerSchema'

export const queryLedger = tool({
  description:
    'Query the bookkeeping ledger. Filter by category, counterparty, month range and minimum absolute amount; optionally aggregate. Returns JSON. Use aggregate="monthly_totals" for time series, "category_totals" for spend breakdowns, "none" for raw rows (capped at 50).',
  inputSchema: z.object({
    ...filterShape,
    aggregate: z.enum(['none', 'monthly_totals', 'category_totals']).optional(),
  }),
  execute: async (input) => {
    if (input.aggregate === 'monthly_totals') return monthlyTotals(toFilter(input))
    if (input.aggregate === 'category_totals') {
      return categoryTotals(input.from_month ?? MONTHS[0], input.to_month ?? MONTHS[MONTHS.length - 1])
    }
    const rows = filterEntries(toFilter(input)).slice(0, 50)
    return { count: rows.length, rows }
  },
})
