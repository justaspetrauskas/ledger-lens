import { evaluate } from '@lmnr-ai/lmnr'
import dataset from './data/agent.json' with { type: 'json' }
import { actionCheck, advisoryCheck, citationIntegrity, groundedJudge, toolSelectionScore } from './evaluators'
import { agentExecutor } from './executors'
import type { AgentResult, AgentTarget, DatasetEntry } from './types'

// One judge call per run, shared by both judged scores.
const judged = new WeakMap<object, ReturnType<typeof groundedJudge>>()
const judge = (output: AgentResult, target: AgentTarget) => {
  if (!judged.has(output)) judged.set(output, groundedJudge(output, target))
  return judged.get(output)!
}

evaluate({
  data: dataset as DatasetEntry<AgentTarget>[],
  executor: agentExecutor,
  evaluators: {
    tools: (output: AgentResult, target?: AgentTarget) => (target ? toolSelectionScore(output, target) : 1),
    citations: (output: AgentResult, target?: AgentTarget) => (target ? citationIntegrity(output, target) : 1),
    approval: (output: AgentResult, target?: AgentTarget) => (target ? actionCheck(output, target) : 1),
    advisory: (output: AgentResult, target?: AgentTarget) => (target ? advisoryCheck(output, target) : 1),
    grounded: async (output: AgentResult, target?: AgentTarget) => (target ? (await judge(output, target)).grounded : 1),
    task: async (output: AgentResult, target?: AgentTarget) => (target ? (await judge(output, target)).task : 1),
  },
  config: { projectApiKey: process.env.LMNR_PROJECT_API_KEY },
  groupName: 'ledger-lens-agent',
})
