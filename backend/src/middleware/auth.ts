// Back office sessions. The login hands out a random token, which the database only keeps as a sha256 hash; it is
// valid for 7 days or until logout. Failed password checks are limited per client address, and for everyone.
import { createHash, randomBytes } from 'node:crypto'
import type { Context } from 'hono'
import { createMiddleware } from 'hono/factory'
import { getConnInfo } from '@hono/node-server/conninfo'
import { db } from '../db/index.js'

declare module 'hono' {
  interface ContextVariableMap {
    sessionHash: string
  }
}

const SESSION_MS = 7 * 24 * 60 * 60 * 1000

const hashToken = (token: string) => createHash('sha256').update(token).digest('hex')

export function createSession() {
  const now = Date.now()
  db.prepare('DELETE FROM admin_sessions WHERE expires_at <= ?').run(now)
  const token = randomBytes(32).toString('base64url')
  const expiresAt = now + SESSION_MS
  db.prepare('INSERT INTO admin_sessions (token_hash, created_at, expires_at) VALUES (?, ?, ?)').run(hashToken(token), now, expiresAt)
  return { token, expiresAt }
}

export function deleteSession(sessionHash: string) {
  db.prepare('DELETE FROM admin_sessions WHERE token_hash = ?').run(sessionHash)
}

// after a password change, the other devices are logged out
export function deleteOtherSessions(sessionHash: string) {
  db.prepare('DELETE FROM admin_sessions WHERE token_hash != ?').run(sessionHash)
}

export const adminAuth = createMiddleware(async (c, next) => {
  const header = c.req.header('Authorization')
  if (!header?.startsWith('Bearer ')) return c.json({ error: 'Non connecté' }, 401)
  const sessionHash = hashToken(header.slice(7))
  const session = db.prepare('SELECT expires_at FROM admin_sessions WHERE token_hash = ?').get(sessionHash) as { expires_at: number } | undefined
  if (!session || session.expires_at <= Date.now()) return c.json({ error: 'Session expirée, reconnectez-vous' }, 401)
  c.set('sessionHash', sessionHash)
  await next()
})

// ─── Failed password checks ─────────────────────────────
// 5 per address every 15 minutes; 50 for everyone together, against attempts spread over many addresses.
const WINDOW_MS = 15 * 60 * 1000
const EVERYONE = 'all'
const limit = (key: string) => (key === EVERYONE ? 50 : 5)
const failures = new Map<string, { count: number, resetAt: number }>()

// In production the API only listens behind the server's reverse proxy, which appends the client address to
// X-Forwarded-For: the last entry is the one to trust.
export function clientAddress(c: Context) {
  const forwarded = c.req.header('x-forwarded-for')?.split(',').map((part) => part.trim()).filter(Boolean)
  if (forwarded?.length) return `ip:${forwarded[forwarded.length - 1]}`
  try {
    return `ip:${getConnInfo(c).remote.address ?? 'unknown'}`
  } catch {
    return 'ip:unknown'
  }
}

/** Seconds to wait before the next try, or 0. */
export function retryAfter(address: string) {
  const now = Date.now()
  let wait = 0
  for (const key of [address, EVERYONE]) {
    const counter = failures.get(key)
    if (counter && counter.resetAt > now && counter.count >= limit(key)) wait = Math.max(wait, Math.ceil((counter.resetAt - now) / 1000))
  }
  return wait
}

export function recordFailure(address: string) {
  const now = Date.now()
  if (failures.size > 1000) {
    for (const [key, counter] of failures) if (counter.resetAt <= now) failures.delete(key)
  }
  for (const key of [address, EVERYONE]) {
    const counter = failures.get(key)
    if (!counter || counter.resetAt <= now) failures.set(key, { count: 1, resetAt: now + WINDOW_MS })
    else if (++counter.count === limit(key) && key === EVERYONE) console.warn('[auth] 50 failed password checks in 15 minutes: logins paused')
  }
}

export function clearFailures(address: string) {
  failures.delete(address)
}

export function tooManyTries(c: Context, wait: number) {
  c.header('Retry-After', String(wait))
  return c.json({ error: `Trop d'essais. Réessayez dans ${Math.ceil(wait / 60)} min.` }, 429)
}
