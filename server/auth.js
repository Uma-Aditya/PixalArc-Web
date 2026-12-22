import crypto from 'node:crypto'
import { db } from './db.js'

export const SESSION_COOKIE_NAME = 'pixelarc_admin_session'
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7 // 7 days

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex')
}

export function parseCookies(cookieHeader) {
  const cookies = {}
  if (!cookieHeader || typeof cookieHeader !== 'string') return cookies
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=')
    if (idx === -1) continue
    const key = part.slice(0, idx).trim()
    const rawVal = part.slice(idx + 1).trim()
    try {
      cookies[key] = decodeURIComponent(rawVal)
    } catch {
      cookies[key] = rawVal
    }
  }
  return cookies
}

export function createSession(adminId) {
  const token = crypto.randomBytes(32).toString('hex')
  const tokenHash = hashToken(token)
  const now = Date.now()
  const expiresAt = now + SESSION_TTL_MS
  db.prepare(
    'INSERT INTO sessions (token_hash, admin_id, expires_at, created_at) VALUES (?, ?, ?, ?)'
  ).run(tokenHash, adminId, expiresAt, new Date(now).toISOString())
  return { token, expiresAt }
}

export function deleteSessionByToken(token) {
  if (!token) return
  db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(hashToken(token))
}

export function purgeExpiredSessions() {
  db.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(Date.now())
}

export function getAuthenticatedAdmin(req) {
  const cookies = parseCookies(req.headers.cookie)
  const token = cookies[SESSION_COOKIE_NAME]
  if (!token || token.length < 32) return null

  const tokenHash = hashToken(token)
  const row = db
    .prepare(
      `SELECT a.id, a.email, a.created_at, a.updated_at, s.expires_at
       FROM sessions s
       JOIN admins a ON a.id = s.admin_id
       WHERE s.token_hash = ?`
    )
    .get(tokenHash)

  if (!row) return null
  if (Number(row.expires_at) <= Date.now()) {
    db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash)
    return null
  }

  return {
    id: row.id,
    email: row.email,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    token,
  }
}

export function buildSessionCookie(token, maxAgeSeconds = Math.floor(SESSION_TTL_MS / 1000)) {
  const isProd = process.env.NODE_ENV === 'production'
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${maxAgeSeconds}`,
  ]
  if (isProd) parts.push('Secure')
  return parts.join('; ')
}

export function buildClearSessionCookie() {
  return buildSessionCookie('', 0)
}

// Simple in-memory login rate limiter (per IP)
const loginAttempts = new Map()
const RATE_WINDOW_MS = 15 * 60 * 1000
const MAX_FAILED_ATTEMPTS = 10

export function checkLoginRateLimit(ip) {
  const key = ip || 'unknown'
  const now = Date.now()
  const entry = loginAttempts.get(key)
  if (!entry || entry.resetAt <= now) return { allowed: true, retryAfterSec: 0 }
  if (entry.count >= MAX_FAILED_ATTEMPTS) {
    return { allowed: false, retryAfterSec: Math.ceil((entry.resetAt - now) / 1000) }
  }
  return { allowed: true, retryAfterSec: 0 }
}

export function recordLoginFailure(ip) {
  const key = ip || 'unknown'
  const now = Date.now()
  const entry = loginAttempts.get(key)
  if (!entry || entry.resetAt <= now) {
    loginAttempts.set(key, { count: 1, resetAt: now + RATE_WINDOW_MS })
  } else {
    entry.count += 1
  }
}

export function clearLoginFailures(ip) {
  loginAttempts.delete(ip || 'unknown')
}
