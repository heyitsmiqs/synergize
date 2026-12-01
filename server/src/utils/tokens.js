import { createHash, randomBytes } from 'node:crypto'
import jwt from 'jsonwebtoken'
import { config } from '../config/env.js'

export const createOpaqueToken = () => randomBytes(32).toString('hex')
export const hashToken = (token) => createHash('sha256').update(token).digest('hex')

export function signAccessToken(userId, sessionId) {
  return jwt.sign(
    { sid: String(sessionId), typ: 'access' },
    config.JWT_ACCESS_SECRET,
    { subject: String(userId), expiresIn: `${config.ACCESS_TOKEN_TTL_MINUTES}m` },
  )
}

export function signRefreshToken(userId, sessionId, persistent) {
  const lifetimeSeconds = persistent
    ? config.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60
    : config.SESSION_TTL_HOURS * 60 * 60
  return jwt.sign(
    { sid: String(sessionId), typ: 'refresh', persistent },
    config.JWT_REFRESH_SECRET,
    { subject: String(userId), expiresIn: lifetimeSeconds },
  )
}
