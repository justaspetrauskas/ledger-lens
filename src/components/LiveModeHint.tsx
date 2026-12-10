import { requestCodeHref, type LiveStatus } from '../hooks/useLiveAccess'

// Explains live mode under the chat while it's selected.
export function LiveModeHint({ liveStatus }: { liveStatus: LiveStatus | null }) {
  if (liveStatus && !liveStatus.available) {
    return (
      <div className="hint">
        Live mode is unavailable right now — questions will use the scripted answers instead.
      </div>
    )
  }
  return (
    <div className="hint">
      Live mode answers with a real Claude model instead of the canned responses. Enter a demo access
      code above{liveStatus?.publicCode ? ' (or use the public one)' : ''}, or{' '}
      <a href={requestCodeHref}>request one</a>. If the daily limit is reached, it falls back to the
      scripted answers.
    </div>
  )
}
