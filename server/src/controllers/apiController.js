import { HttpError } from '../middleware/routeErrors.js'

export function endpoint(name) {
  return (_req, _res, next) => {
    next(new HttpError(
      501,
      'ENDPOINT_NOT_READY',
      `${name} is routed and validated; its database behavior will be completed in Phase 4.`,
    ))
  }
}
