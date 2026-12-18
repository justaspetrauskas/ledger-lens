import { evaluate } from '@lmnr-ai/lmnr'
import dataset from './data/tool-selection.json' with { type: 'json' }
import { toolSelectionScore } from './evaluators'
import { toolSelectionExecutor } from './executors'
import type { AgentResult, DatasetEntry, ToolSelectionTarget } from './types'

evaluate({
  data: dataset as DatasetEntry<ToolSelectionTarget>[],
  executor: toolSelectionExecutor,
  evaluators: {
    selectionScore: (output: AgentResult, target?: ToolSelectionTarget) =>
      !target || target.category === 'secondary' ? 1 : toolSelectionScore(output, target),
  },
  config: { projectApiKey: process.env.LMNR_PROJECT_API_KEY },
  groupName: 'ledger-lens-tool-selection',
})
