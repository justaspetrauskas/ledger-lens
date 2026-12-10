import { useEffect, useState } from 'react'
import type { Mode } from '../lib/chatMessage'

export type CodeStatus = 'valid' | 'invalid' | 'unavailable'

export interface LiveStatus {
  available: boolean
  remaining: number
  publicCode?: string | null
}

// Where a visitor without a code is pointed to request one.
const CONTACT_EMAIL = 'justbeready@gmail.com'
export const requestCodeHref =
  `mailto:${CONTACT_EMAIL}` +
  `?subject=${encodeURIComponent('Ledger Lens — demo access code')}` +
  `&body=${encodeURIComponent("Hi Justas,\n\nCould I get a demo access code to try Ledger Lens in live mode?\n\nThanks!")}`

// Check a demo code without spending budget; 'unavailable' = live mode not configured/reachable, distinct from a wrong code.
async function verifyCode(code: string): Promise<CodeStatus> {
  let res: Response
  try {
    res = await fetch('/api/verify', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ code }),
    })
  } catch {
    return 'unavailable'
  }
  if (res.status === 503) return 'unavailable'
  if (!res.ok) return 'invalid'
  const body = (await res.json().catch(() => null)) as { valid?: boolean } | null
  return body?.valid ? 'valid' : 'invalid'
}

// Scripted vs live mode, the typed demo code, and whether the server will accept it.
export function useLiveAccess() {
  const [mode, setMode] = useState<Mode>('scripted')
  const [accessCode, setAccessCode] = useState('')
  const [liveStatus, setLiveStatus] = useState<LiveStatus | null>(null)
  // null = empty/unchecked, 'checking' = mid-request.
  const [codeStatus, setCodeStatus] = useState<CodeStatus | 'checking' | null>(null)

  // Ask the proxy whether live mode is usable (key configured, budget left).
  useEffect(() => {
    fetch('/api/status')
      .then((r) => (r.ok ? r.json() : null))
      .then(setLiveStatus)
      .catch(() => setLiveStatus({ available: false, remaining: 0 }))
  }, [])

  // Confirm the code as it's typed (debounced), so the field shows 'active' before the first question.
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
  const applyPublicCode = () => {
    if (!liveStatus?.publicCode) return
    setMode('live')
    setAccessCode(liveStatus.publicCode)
  }

  return { mode, setMode, accessCode, setAccessCode, liveStatus, codeStatus, applyPublicCode }
}

export type LiveAccess = ReturnType<typeof useLiveAccess>
