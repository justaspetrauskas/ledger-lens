import type { LiveAccess } from '../hooks/useLiveAccess'
import { ModeSwitch } from './ModeSwitch'

export function TopBar({
  access,
  auditCount,
  onOpenAudit,
}: {
  access: LiveAccess
  auditCount: number
  onOpenAudit: () => void
}) {
  return (
    <header className="topbar">
      <div className="brand">
        <span className="brand-mark" aria-hidden>◎</span>
        <div>
          <strong>Ledger Lens</strong>
          <span className="brand-sub">
            Trustworthy AI patterns for financial data — streaming · citations · human-in-the-loop
          </span>
        </div>
      </div>
      <div className="topbar-right">
        <ModeSwitch access={access} />
        <button type="button" className="audit-toggle" onClick={onOpenAudit} aria-haspopup="dialog">
          Audit log
          {auditCount > 0 && <span className="audit-toggle-count">{auditCount}</span>}
        </button>
      </div>
    </header>
  )
}
