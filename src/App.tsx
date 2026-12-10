import { useEffect, useRef, useState } from 'react'
import { useAuditLog } from './hooks/useAuditLog'
import { useLedgerChat } from './hooks/useLedgerChat'
import { useLiveAccess } from './hooks/useLiveAccess'
import { viewOf } from './lib/chatMessage'
import { AssistantMessage } from './components/AssistantMessage'
import { AuditDrawer } from './components/AuditDrawer'
import { CitationDrawer } from './components/CitationDrawer'
import { Composer } from './components/Composer'
import { EmptyState } from './components/EmptyState'
import { KpiStrip } from './components/KpiStrip'
import { LiveModeHint } from './components/LiveModeHint'
import { Sidebar } from './components/Sidebar'

export default function App() {
  const access = useLiveAccess()
  const { mode, liveStatus } = access
  const audit = useAuditLog()
  const { messages, status, error, busy, ask, stop } = useLedgerChat(mode, access.accessCode)

  // Only one side drawer is open at a time: a citation's source rows, or the audit log.
  const [activeCitation, setActiveCitation] = useState<{ messageId: string; n: number } | null>(null)
  const [auditOpen, setAuditOpen] = useState(false)

  const scrollRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    // the empty state reads from the top; only a running conversation follows its newest message
    if (messages.length === 0) return
    requestAnimationFrame(() => scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight }))
  }, [messages])

  const openAudit = () => {
    setActiveCitation(null)
    setAuditOpen(true)
    audit.reload()
  }

  const toggleCitation = (messageId: string, n: number) => {
    setAuditOpen(false)
    setActiveCitation((cur) => (cur?.messageId === messageId && cur.n === n ? null : { messageId, n }))
  }

  const citedMessage = messages.find((m) => m.id === activeCitation?.messageId)
  const citation = citedMessage && activeCitation ? viewOf(citedMessage).citations[activeCitation.n - 1] : undefined
  const waitingForFirstChunk = status === 'submitted' && messages.at(-1)?.role === 'user'
  const canTryLive = mode === 'scripted' && liveStatus?.available && liveStatus.publicCode

  return (
    <div className="app">
      <Sidebar access={access} auditCount={audit.entries.length} auditOpen={auditOpen} onOpenAudit={openAudit} />

      <div className="workspace">
        <div className="main-col">
          <KpiStrip />
          <main className="chat" ref={scrollRef}>
            {messages.length === 0 && (
              <EmptyState
                onAsk={(qa) => ask(qa.question, qa.id)}
                onTryLive={canTryLive ? access.applyPublicCode : undefined}
              />
            )}

            {messages.map((m, idx) =>
              m.role === 'user' ? (
                <div key={m.id} className="msg msg-user">
                  {viewOf(m).text}
                </div>
              ) : (
                <AssistantMessage
                  key={m.id}
                  message={m}
                  streaming={busy && idx === messages.length - 1}
                  activeCitation={activeCitation?.messageId === m.id ? activeCitation.n : null}
                  onCitationClick={(n) => toggleCitation(m.id, n)}
                  onDecision={(action, outcome) => audit.record(m.id, action, outcome)}
                />
              ),
            )}

            {waitingForFirstChunk && (
              <div className="msg msg-assistant">
                <span className="cursor" aria-hidden />
              </div>
            )}

            {error && <div className="hint hint--fallback">The answer stopped partway: {error.message}</div>}

            {mode === 'live' && <LiveModeHint liveStatus={liveStatus} />}
          </main>

          <Composer mode={mode} busy={busy} onAsk={ask} onStop={() => void stop()} />
        </div>

        {citation && activeCitation && (
          <CitationDrawer citation={citation} index={activeCitation.n} onClose={() => setActiveCitation(null)} />
        )}

        {auditOpen && <AuditDrawer entries={audit.entries} onClose={() => setAuditOpen(false)} />}
      </div>
    </div>
  )
}
