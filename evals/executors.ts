import './env'
import { createAnthropic } from '@ai-sdk/anthropic'
import { generateText } from 'ai'
import { agentSettings } from '../server/agent/run'
import type { AgentResult, DataPart, EvalData } from './types'

const anthropic = createAnthropic()

// Runs the real agent — real prompt, real tools, real ledger. The ledger is static data,
// so no mocks are needed: tool results are deterministic. Tool UI writes are recorded instead of streamed.
export const runAgentCase = async (data: EvalData, maxSteps?: number): Promise<AgentResult> => {
  const parts: DataPart[] = []
  const writer = { write: (part: DataPart) => void parts.push(part) }

  const result = await generateText(agentSettings(anthropic, data.history ?? [], data.prompt, { writer, maxSteps }))

  return {
    text: result.text,
    toolCalls: result.steps.flatMap((s) => s.toolCalls.map((tc) => ({ toolName: tc.toolName, input: tc.input }))),
    toolResults: result.steps.flatMap((s) => s.toolResults.map((tr) => ({ toolName: tr.toolName, output: tr.output }))),
    parts,
  }
}

// Single turn: stop after the first model step and look only at what it chose to call.
export const toolSelectionExecutor = (data: EvalData) => runAgentCase(data, 1)

export const agentExecutor = (data: EvalData) => runAgentCase(data)
