import { useState } from 'react'
import { scriptedQAs } from '../data/scripted'
import type { Mode } from '../lib/chatMessage'
import { Icon } from './Icon'

// Suggested-question chips plus the free-text input.
export function Composer({
  mode,
  busy,
  onAsk,
  onStop,
}: {
  mode: Mode
  busy: boolean
  onAsk: (question: string, qaId?: string) => void
  onStop: () => void
}) {
  const [input, setInput] = useState('')

  const placeholder =
    mode === 'live' ? 'Ask anything about the books…' : 'Free text needs Live mode — or pick a question above'

  const submit = () => {
    const q = input.trim()
    if (!q) return
    setInput('')
    onAsk(q)
  }

  return (
    <footer className="composer">
      <div className="chips">
        {scriptedQAs.map((qa) => (
          <button key={qa.id} type="button" className="chip" disabled={busy} onClick={() => onAsk(qa.question, qa.id)}>
            {qa.question}
          </button>
        ))}
      </div>
      <div className="input-row">
        <input
          aria-label="Question"
          value={input}
          disabled={busy}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && submit()}
          placeholder={placeholder}
        />
        {busy ? (
          <button type="button" className="btn" onClick={onStop}>
            <Icon name="stop" size={14} /> Stop
          </button>
        ) : (
          <button type="button" className="btn btn-primary" disabled={!input.trim()} onClick={submit}>
            Ask
          </button>
        )}
      </div>
      {/* narrow screens truncate the placeholder, so its instruction is repeated in full here */}
      <p className="composer-help" aria-hidden>
        {placeholder}
      </p>
    </footer>
  )
}
