import type { Decision } from '../hooks/useAuditLog'
import { viewOf, type FallbackReason, type LedgerMessage } from '../lib/chatMessage'
import type { ProposedAction } from '../lib/types'
import { ApprovalCard } from './ApprovalCard'
import { ChartMessage } from './ChartMessage'
import { Markdown } from './Markdown'

// Why the server answered with the scripted demo instead of the live model.
const fallbackNote: Record<FallbackReason, string> = {
  unauthorized: 'That demo code wasn’t recognised — showing the scripted answer instead.',
  exhausted: 'The live demo budget is spent for now — showing the scripted answer instead.',
  unavailable: 'Live mode isn’t configured on this server — showing the scripted answer instead.',
}

// One answer: streamed text with citation markers, then (once done) chart, approval card and footers.
export function AssistantMessage({
  message,
  streaming,
  activeCitation,
  onCitationClick,
  onDecision,
}: {
  message: LedgerMessage
  streaming: boolean
  activeCitation: number | null
  onCitationClick: (n: number) => void
  onDecision: (action: ProposedAction, outcome: Decision) => void
}) {
  const view = viewOf(message)
  const { action } = view
  const reason = message.metadata?.reason

  return (
    <div className="msg msg-assistant">
      <Markdown text={view.text} activeCitation={activeCitation} onCitationClick={onCitationClick} />
      {streaming && <span className="cursor" aria-hidden />}
      {!streaming && view.chart && <ChartMessage spec={view.chart} />}
      {!streaming && action && <ApprovalCard action={action} onDecision={(o) => onDecision(action, o)} />}
      {reason && <div className="hint hint--fallback">{fallbackNote[reason]}</div>}
      {!streaming && view.advisory && (
        <div className="advisory-note">Analysis, not financial advice — verify against the cited rows.</div>
      )}
    </div>
  )
}
