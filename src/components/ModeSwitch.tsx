import { requestCodeHref, type LiveAccess } from '../hooks/useLiveAccess'

// Scripted / Live toggle, plus the demo-code field and its live validation status.
export function ModeSwitch({ access }: { access: LiveAccess }) {
  const { mode, setMode, accessCode, setAccessCode, codeStatus } = access

  return (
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
          {codeStatus === 'valid' && <span className="code-status code-status--good">✓ Live access active</span>}
          {codeStatus === 'invalid' && <span className="code-status code-status--bad">Code not recognised</span>}
          {codeStatus === 'unavailable' && <span className="code-status">Live mode unavailable here</span>}
          {codeStatus !== 'valid' && (
            <a className="need-code" href={requestCodeHref}>
              Need a code?
            </a>
          )}
        </div>
      )}
    </div>
  )
}
