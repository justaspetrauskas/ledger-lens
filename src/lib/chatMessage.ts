import type { UIMessage } from 'ai'
import type { AssistantPayload, ChartSpec, CitationDef, ProposedAction } from './types'

export type LedgerDataParts = {
  chart: ChartSpec
  citation: CitationDef
  action: ProposedAction
  advisory: true
}

export type FallbackReason = 'unauthorized' | 'exhausted' | 'unavailable'

export type LedgerMetadata = {
  source: 'live' | 'scripted'
  reason?: FallbackReason
}

export type LedgerMessage = UIMessage<LedgerMetadata, LedgerDataParts>

export interface MessageView extends AssistantPayload {
  text: string
}

export function viewOf(message: LedgerMessage): MessageView {
  const view: MessageView = { text: '', answer: '', citations: [] }
  for (const part of message.parts) {
    if (part.type === 'text') view.text += part.text
    else if (part.type === 'data-citation') view.citations.push(part.data)
    else if (part.type === 'data-chart') view.chart = part.data
    else if (part.type === 'data-action') view.action = part.data
    else if (part.type === 'data-advisory') view.advisory = true
  }
  view.answer = view.text
  return view
}