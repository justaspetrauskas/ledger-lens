

export type Mode = 'scripted' | 'live'

export type CodeStatus = 'valid' | 'invalid' | 'unavailable'

export async function verifyCode(code: string): Promise<CodeStatus> {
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