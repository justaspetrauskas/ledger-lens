import { scriptedQAs, type ScriptedQA } from '../data/scripted'
import { flaggedForReviewCount } from '../lib/ledgerQuery'

// How many items the assistant would flag, and the question that surfaces them.
const reviewCount = flaggedForReviewCount()
const anomalyQa = scriptedQAs.find((qa) => qa.id === 'anomalies')

export function EmptyState({
  onAsk,
  onTryLive,
}: {
  onAsk: (qa: ScriptedQA) => void
  /** Set only when a public live code is on offer. */
  onTryLive?: () => void
}) {
  return (
    <div className="empty">
      <h1>Ask the books anything.</h1>
      <p>
        Two and a half years of (fictional) bookkeeping for a Copenhagen coffee roastery — ~1,400
        ledger rows. Every answer streams in, cites the exact rows behind it, and asks before acting.
      </p>
      {reviewCount > 0 && anomalyQa && (
        <button type="button" className="review-banner" onClick={() => onAsk(anomalyQa)}>
          <span className="review-banner-dot" aria-hidden />
          {reviewCount === 1 ? '1 item needs review' : `${reviewCount} items need review`}
          <span className="review-banner-cta">Show me →</span>
        </button>
      )}
      {onTryLive && (
        <p className="empty-live">
          <button type="button" className="empty-live-btn" onClick={onTryLive}>
            Try live mode with a real model →
          </button>
          <span className="empty-live-note">
            Free, spend-capped demo code — ask anything, not just the suggestions.
          </span>
        </p>
      )}
    </div>
  )
}
