import type { LiveAccess } from '../hooks/useLiveAccess'
import { Icon } from './Icon'
import { ModeSwitch } from './ModeSwitch'

export function Sidebar({
  access,
  auditCount,
  auditOpen,
  onOpenAudit,
}: {
  access: LiveAccess
  auditCount: number
  auditOpen: boolean
  onOpenAudit: () => void
}) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand-mark">
          <Icon name="logo" size={18} />
        </span>
        <div>
          <strong className="brand-name">Ledger Lens</strong>
          <span className="brand-sub">
            Trustworthy AI patterns for financial data — streaming · citations · human-in-the-loop
          </span>
        </div>
      </div>

      <nav className="nav" aria-label="Main">
        <span className={`nav-item${auditOpen ? '' : ' nav-item--current'}`} aria-current={auditOpen ? undefined : 'page'}>
          <Icon name="chat" />
          Assistant
        </span>
        <button
          type="button"
          className={`nav-item${auditOpen ? ' nav-item--current' : ''}`}
          onClick={onOpenAudit}
          aria-haspopup="dialog"
        >
          <Icon name="log" />
          Audit log
          {auditCount > 0 && <span className="nav-count">{auditCount}</span>}
        </button>
      </nav>

      <ModeSwitch access={access} />
    </aside>
  )
}
