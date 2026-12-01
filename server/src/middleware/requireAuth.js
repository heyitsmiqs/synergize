import { HttpError } from './routeErrors.js'

// The session-backed authentication check is added with the account/session models.
export function requireAuth(_req, _res, next) {
  return next(new HttpError(501, 'AUTH_NOT_READY', 'Authentication will be enabled when the session models are added.'))
}
