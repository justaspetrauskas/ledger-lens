import { useCallback, useEffect, useRef, useState } from 'react'
import { useChat } from '@ai-sdk/react'
import { DefaultChatTransport } from 'ai'
import { scriptedQAs, type ScriptedQA } from './data/scripted'
import { Markdown } from './lib/markdown'
import { flaggedForReviewCount } from './lib/ledgerQuery'
import { viewOf, type FallbackReason, type LedgerMessage } from './lib/chatMessage'
import { verifyCode, type CodeStatus, type Mode } from './lib/liveAccess'
import type { AuditEntry, ProposedAction } from './lib/types'
import { ChartMessage } from './components/ChartMessage'
import { CitationDrawer } from './components/CitationDrawer'
import { ApprovalCard } from './components/ApprovalCard'
import { AuditDrawer } from './components/AuditDrawer'
import { KpiStrip } from './components/KpiStrip'

// Where a visitor without a code is pointed to request one.
const CONTACT_EMAIL = 'justbeready@gmail.com'
const requestCodeHref =
  `mailto:${CONTACT_EMAIL}` +
  `?subject=${encodeURIComponent('Ledger Lens — demo access code')}` +
  `&body=${encodeURIComponent("Hi Justas,\n\nCould I get a demo access code to try Ledger Lens in live mode?\n\nThanks!")}`

// How many items the assistant would flag, and the question that surfaces them.
const reviewCount = flaggedForReviewCount()
const anomalyQa = scriptedQAs.find((qa) => qa.id === 'anomalies')

// Why the server answered with the scripted demo instead of the live model — shown under that answer.
function fallbackNoteFor(reason: FallbackReason): string {
  switch (reason) {
    case 'unauthorized':
      return 'That demo code wasn’t recognised — showing the scripted answer instead.'
    case 'exhausted':
      return 'The live demo budget is spent for now — showing the scripted answer instead.'
    case 'unavailable':
      return 'Live mode isn’t configured on this server — showing the scripted answer instead.'
  }
}

export default function App() {
  const [mode, setMode] = useState<Mode>('scripted')
  const [accessCode, setAccessCode] = useState('')
  const [input, setInput] = useState('')
  const [active, setActive] = useState<{ itemId: string; n: number } | null>(null)
  const [audit, setAudit] = useState<AuditEntry[]>([])
  const [auditOpen, setAuditOpen] = useState(false)
  const [liveStatus, setLiveStatus] = useState<{
    available: boolean
    remaining: number
    publicCode?: string | null
  } | null>(null)
  // Whether the typed code is confirmed live (null = empty/unchecked, 'checking' = mid-request).
  const [codeStatus, setCodeStatus] = useState<CodeStatus | 'checking' | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  // The transport is created once; refs let its body function read the current mode and code at send time.
  const modeRef = useRef(mode)
  const codeRef = useRef(accessCode)
  useEffect(() => {
    modeRef.current = mode
    codeRef.current = accessCode
  }, [mode, accessCode])

  // The server decides live vs scripted; the browser only sends the mode, the code and the text of each message.
  const [transport] = useState(
    () =>
      new DefaultChatTransport<LedgerMessage>({
        api: '/api/ask',
        body: () => ({ mode: modeRef.current, code: codeRef.current }),
        prepareSendMessagesRequest: ({ messages, body }) => ({
          body: {
            ...body,
            messages: messages.map((m) => ({ role: m.role, parts: m.parts.filter((p) => p.type === 'text') })),
          },
        }),
      }),
  )
  const { messages, sendMessage, status, stop, error } = useChat<LedgerMessage>({ transport })
  const busy = status === 'submitted' || status === 'streaming'

  // Ask the proxy whether live mode is usable (key configured, budget left).
  useEffect(() => {
    fetch('/api/status')
      .then((r) => (r.ok ? r.json() : null))
      .then((s) => setLiveStatus(s))
      .catch(() => setLiveStatus({ available: false, remaining: 0 }))
  }, [])

  // Confirm the demo code against the proxy as it's typed (debounced), so the field shows 'active' before the first question.
  useEffect(() => {
    const code = accessCode.trim()
    if (mode !== 'live' || !code) {
      setCodeStatus(null)
      return
    }
    if (liveStatus && !liveStatus.available) {
      setCodeStatus('unavailable')
      return
    }
    setCodeStatus('checking')
    let cancelled = false
    const t = setTimeout(() => {
      verifyCode(code).then((s) => {
        if (!cancelled) setCodeStatus(s)
      })
    }, 450)
    return () => {
      cancelled = true
      clearTimeout(t)
    }
  }, [accessCode, mode, liveStatus])

  // One-click "try live mode": switch to live and drop in the public demo code the server advertised.
  const useDemoCode = () => {
    if (!liveStatus?.publicCode) return
    setMode('live')
    setAccessCode(liveStatus.publicCode)
  }

  useEffect(() => {
    requestAnimationFrame(() => {
      scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight })
    })
  }, [messages])

  // Load the shared server-side log — used on mount and whenever the drawer opens, so a
  // proposal made from another surface (e.g. MCP) shows up on refresh.
  const loadAudit = useCallback(() => {
    fetch('/api/audit')
      .then((r) => (r.ok ? r.json() : []))
      .then(setAudit)
      .catch(() => {})
  }, [])

  useEffect(() => {
    loadAudit()
  }, [loadAudit])

  // Record a human decision into the shared audit trail, keyed by message id so each action logs once.
  const recordDecision = useCallback(
    (
      id: string,
      action: ProposedAction,
      outcome: { decision: 'approved' | 'rejected'; draftEdited: boolean },
    ) => {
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
        .then(loadAudit)
        .catch(() => {})
    },
    [loadAudit],
  )

  // Open the audit drawer; the two side drawers are mutually exclusive.
  const openAudit = () => {
    setActive(null)
    setAuditOpen(true)
    loadAudit()
  }

  const ask = (question: string, qaId?: string) => {
    if (busy) return
    void sendMessage({ text: question }, qaId ? { body: { qaId } } : undefined)
  }

  const submitFreeText = () => {
    const q = input.trim()
    if (!q) return
    setInput('')
    ask(q)
  }

  const askQa = (qa: ScriptedQA) => ask(qa.question, qa.id)

  const activeMessage = messages.find((m) => m.id === active?.itemId)
  const activeCitation = activeMessage && active ? viewOf(activeMessage).citations[active.n - 1] : undefined
  const waitingForFirstChunk = status === 'submitted' && messages.at(-1)?.role === 'user'

  return (
    <div className="app">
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
          <div className="mode">
            <label className={`mode-pill${mode === 'scripted' ? ' mode-pill--on' : ''}`}>
              <input type="radio" checked={mode === 'scripted'} onChange={() => setMode('scripted')} />
              Scripted demo
            </label>
            <label className={`mode-pill${mode === 'live' ? ' mode-pill--on' : ''}`}>
              <input type="radio" checked={mode === 'live'} onChange={() => setMode('live')} />
              Live API
              {mode === 'live' && codeStatus === 'valid' && (
                <span className="mode-live-dot" aria-label="live access active" />
              )}
            </label>
            {mode === 'live' && (
              <div className="code-field">
                <input
                  type="text"
                  className={`key-input${codeStatus === 'invalid' ? ' key-input--bad' : ''}${codeStatus === 'valid' ? ' key-input--good' : ''}`}
                  placeholder="Demo access code"
                  value={accessCode}
                  onChange={(e) => setAccessCode(e.target.value)}
                  autoComplete="off"
                  spellCheck={false}
                  aria-invalid={codeStatus === 'invalid'}
                />
                {codeStatus === 'checking' && <span className="code-status">Checking…</span>}
                {codeStatus === 'valid' && (
                  <span className="code-status code-status--good">✓ Live access active</span>
                )}
                {codeStatus === 'invalid' && (
                  <span className="code-status code-status--bad">Code not recognised</span>
                )}
                {codeStatus === 'unavailable' && (
                  <span className="code-status">Live mode unavailable here</span>
                )}
                {codeStatus !== 'valid' && (
                  <a className="need-code" href={requestCodeHref}>
                    Need a code?
                  </a>
                )}
              </div>
            )}
          </div>
          <button
            type="button"
            className="audit-toggle"
            onClick={openAudit}
            aria-haspopup="dialog"
          >
            Audit log
            {audit.length > 0 && <span className="audit-toggle-count">{audit.length}</span>}
          </button>
        </div>
      </header>

      <KpiStrip />

      <div className="layout">
        <main className="chat" ref={scrollRef}>
          {messages.length === 0 && (
            <div className="empty">
              <h1>Ask the books anything.</h1>
              <p>
                Two and a half years of (fictional) bookkeeping for a Copenhagen coffee roastery —
                ~1,400 ledger rows. Every answer streams in, cites the exact rows behind it, and
                asks before acting.
              </p>
              {reviewCount > 0 && anomalyQa && (
                <button type="button" className="review-banner" onClick={() => askQa(anomalyQa)}>
                  <span className="review-banner-dot" aria-hidden />
                  {reviewCount === 1 ? '1 item needs review' : `${reviewCount} items need review`}
                  <span className="review-banner-cta">Show me →</span>
                </button>
              )}
              {mode === 'scripted' && liveStatus?.available && liveStatus.publicCode && (
                <p className="empty-live">
                  <button type="button" className="empty-live-btn" onClick={useDemoCode}>
                    Try live mode with a real model →
                  </button>
                  <span className="empty-live-note">
                    Free, spend-capped demo code — ask anything, not just the suggestions.
                  </span>
                </p>
              )}
            </div>
          )}

          {messages.map((m, idx) => {
            const view = viewOf(m)
            if (m.role === 'user') {
              return <div key={m.id} className="msg msg-user">{view.text}</div>
            }
            const done = !(busy && idx === messages.length - 1)
            return (
              <div key={m.id} className="msg msg-assistant">
                <Markdown
                  text={view.text}
                  activeCitation={active?.itemId === m.id ? active.n : null}
                  onCitationClick={(n) => {
                    setAuditOpen(false)
                    setActive((cur) => (cur?.itemId === m.id && cur.n === n ? null : { itemId: m.id, n }))
                  }}
                />
                {!done && <span className="cursor" aria-hidden />}
                {done && view.chart && <ChartMessage spec={view.chart} />}
                {done && view.action && (
                  <ApprovalCard action={view.action} onDecision={(o) => recordDecision(m.id, view.action!, o)} />
                )}
                {m.metadata?.reason && (
                  <div className="hint hint--fallback">{fallbackNoteFor(m.metadata.reason)}</div>
                )}
                {done && view.advisory && (
                  <div className="advisory-note">
                    Analysis, not financial advice — verify against the cited rows.
                  </div>
                )}
              </div>
            )
          })}

          {waitingForFirstChunk && (
            <div className="msg msg-assistant">
              <span className="cursor" aria-hidden />
            </div>
          )}

          {error && <div className="hint hint--fallback">The answer stopped partway: {error.message}</div>}

          {mode === 'live' && (
            <div className="hint">
              {liveStatus && !liveStatus.available ? (
                <>
                  Live mode is unavailable right now — questions will use the scripted answers
                  instead.
                </>
              ) : (
                <>
                  Live mode answers with a real Claude model instead of the canned responses. Enter
                  a demo access code above{liveStatus?.publicCode ? ' (or use the public one)' : ''},
                  or <a href={requestCodeHref}>request one</a>. If the daily limit is reached, it
                  falls back to the scripted answers.
                </>
              )}
            </div>
          )}
        </main>

        {activeCitation && active && (
          <CitationDrawer
            citation={activeCitation}
            index={active.n}
            onClose={() => setActive(null)}
          />
        )}

        {auditOpen && <AuditDrawer entries={audit} onClose={() => setAuditOpen(false)} />}
      </div>

      <footer className="composer">
        <div className="chips">
          {scriptedQAs.map((qa) => (
            <button
              key={qa.id}
              type="button"
              className="chip"
              disabled={busy}
              onClick={() => askQa(qa)}
            >
              {qa.question}
            </button>
          ))}
        </div>
        <div className="input-row">
          <input
            value={input}
            disabled={busy}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && submitFreeText()}
            placeholder={
              mode === 'live'
                ? 'Ask anything about the books…'
                : 'Free text needs Live mode — or pick a question above'
            }
          />
          {busy ? (
            <button type="button" className="btn" onClick={() => void stop()}>
              ⏹ Stop
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-primary"
              disabled={busy || !input.trim()}
              onClick={submitFreeText}
            >
              Ask
            </button>
          )}
        </div>
      </footer>
    </div>
  )
}