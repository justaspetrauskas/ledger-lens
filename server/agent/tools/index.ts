import { addCitation } from './addCitation'
import { flagAdvisory } from './flagAdvisory'
import { proposeAction } from './proposeAction'
import { queryLedger } from './queryLedger'
import { renderChart } from './renderChart'
import type { DataWriter } from './types'

// All tools the agent can call. Build a fresh set per answer so citation numbering restarts at [1].
export const buildTools = (writer: DataWriter) => ({
  query_ledger: queryLedger,
  render_chart: renderChart(writer),
  add_citation: addCitation(writer),
  flag_advisory: flagAdvisory(writer),
  propose_action: proposeAction(writer),
})

export type ToolName = keyof ReturnType<typeof buildTools>
