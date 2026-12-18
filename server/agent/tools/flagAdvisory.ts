import { tool } from 'ai'
import { z } from 'zod'
import type { DataWriter } from './types'

export const flagAdvisory = (writer: DataWriter) =>
  tool({
    description:
      'Flag this answer as interpretive — analysis, a judgment, or a recommendation rather than a plain figure lookup. Renders a quiet "not financial advice" footer. Call at most once, only when the answer goes beyond reporting figures.',
    inputSchema: z.object({}),
    execute: async () => {
      writer.write({ type: 'data-advisory', id: 'advisory', data: true })
      return 'Advisory footer added.'
    },
  })
