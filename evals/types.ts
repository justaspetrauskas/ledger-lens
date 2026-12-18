import type { AgentTurn } from '../server/agent/run'
import type { ToolName } from '../server/agent/tools'
import type { DataWriter } from '../server/agent/tools/types'

export type DataPart = Parameters<DataWriter['write']>[0]

/** One question to the agent, optionally mid-conversation. */
export interface EvalData {
  prompt: string
  history?: AgentTurn[]
}

/** Single-turn: which tools does the model reach for first? */
export interface ToolSelectionTarget {
  /** Tools that MUST be selected (golden) */
  expectedTools?: ToolName[]
  /** Tools that MUST NOT be selected (negative) */
  forbiddenTools?: ToolName[]
  category: 'golden' | 'secondary' | 'negative'
}

/** Full run: did the agent finish the task the way the product promises? */
export interface AgentTarget {
  /** What a good answer does, for the LLM judge */
  task: string
  expectedTools?: ToolName[]
  forbiddenTools?: ToolName[]
  /** Answer states ledger figures, so it must cite rows */
  citations?: boolean
  /** Approval card the run must (or must not) produce */
  action?: 'standard' | 'elevated' | 'none'
  /** Interpretive answer, so the advisory footer must show */
  advisory?: boolean
  category: 'task-completion' | 'abstention' | 'approval' | 'conversation-continuation'
}

export interface AgentResult {
  text: string
  /** Every tool call in order */
  toolCalls: Array<{ toolName: string; input: unknown }>
  toolResults: Array<{ toolName: string; output: unknown }>
  /** Data parts the tools pushed to the UI (citations, chart, action, advisory) */
  parts: DataPart[]
}

export interface DatasetEntry<T> {
  data: EvalData
  target: T
  metadata?: { description?: string }
}
