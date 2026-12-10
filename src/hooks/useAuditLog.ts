import { useCallback, useEffect, useState } from 'react'
import type { AuditEntry, ProposedAction } from '../lib/types'

export type Decision = { decision: 'approved' | 'rejected'; draftEdited: boolean }

// The shared server-side decision log: loaded on mount and on demand, so a proposal
// made from another surface (e.g. MCP) shows up on refresh.
export function useAuditLog() {
  const [entries, setEntries] = useState<AuditEntry[]>([])

  const reload = useCallback(() => {
    fetch('/api/audit')
      .then((r) => (r.ok ? r.json() : []))
      .then(setEntries)
      .catch(() => {})
  }, [])

  useEffect(reload, [reload])

  // Keyed by message id so each action logs once.
  const record = useCallback(
    (id: string, action: ProposedAction, outcome: Decision) => {
      fetch('/api/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id,
          title: action.title,
          risk: action.risk ?? 'standard',
          decision: outcome.decision,
          draftEdited: outcome.draftEdited,
        }),
      })
        .then(reload)
        .catch(() => {})
    },
    [reload],
  )

  return { entries, reload, record }
}
