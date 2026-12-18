import { tool } from 'ai'
import { z } from 'zod'
import type { DataWriter } from './types'

export const renderChart = (writer: DataWriter) =>
  tool({
    description: 'Render a chart in the UI. Call at most once per answer, with data you obtained from query_ledger.',
    inputSchema: z.object({
      type: z.enum(['line', 'bar', 'donut']),
      title: z.string(),
      labels: z.array(z.string()),
      series: z.array(z.object({ name: z.string(), data: z.array(z.number()) })),
    }),
    execute: async (chart) => {
      writer.write({ type: 'data-chart', id: 'chart', data: chart })
      return 'Chart rendered.'
    },
  })
