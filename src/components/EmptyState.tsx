import { scriptedQAs, type ScriptedQA } from '../data/scripted'
import { findDuplicateCandidates, flaggedForReviewCount, fmtDKK } from '../lib/ledgerQuery'

// How many items the assistant would flag, the rows behind them, and the question that surfaces them.
const reviewCount = flaggedForReviewCount()
const flaggedRows = findDuplicateCandidates()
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
        <section className="review-panel" aria-label="Flagged for review">
          <button type="button" className="review-banner" onClick={() => onAsk(anomalyQa)}>
            <span className="review-banner-dot" aria-hidden />
            {reviewCount === 1 ? '1 item needs review' : `${reviewCount} items need review`}
            <span className="review-banner-cta">Show me →</span>
          </button>
          <table className="review-rows">
            <thead>
              <tr>
                <th scope="col">Date</th>
                <th scope="col">Description</th>
                <th scope="col">Counterparty</th>
                <th scope="col" className="num">Amount</th>
              </tr>
            </thead>
            <tbody>
              {flaggedRows.map((r) => (
                <tr key={r.id}>
                  <td className="date">{r.date}</td>
                  <td>{r.description}</td>
                  <td>{r.counterparty}</td>
                  <td className={`num ${r.amount >= 0 ? 'amount-in' : 'amount-out'}`}>{fmtDKK(r.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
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
