import jwt from 'jsonwebtoken'
import mongoose from 'mongoose'
import { config } from '../config/env.js'
import { Home, Session, User } from '../models/index.js'
import { HttpError } from './routeErrors.js'

export async function requireAuth(req, _res, next) {
  const authorization = req.get('authorization') || ''
  const [scheme, token] = authorization.split(' ')
  if (scheme?.toLowerCase() !== 'bearer' || !token) {
    return next(new HttpError(401, 'UNAUTHENTICATED', 'Sign in to continue.'))
  }

  let claims
  try {
    claims = jwt.verify(token, config.JWT_ACCESS_SECRET)
  } catch {
    return next(new HttpError(401, 'UNAUTHENTICATED', 'Sign in to continue.'))
  }
  if (claims.typ !== 'access' || !claims.sid || !claims.sub ||
      !mongoose.isValidObjectId(claims.sid) || !mongoose.isValidObjectId(claims.sub)) {
    return next(new HttpError(401, 'UNAUTHENTICATED', 'Sign in to continue.'))
  }

  const [session, user] = await Promise.all([
    Session.findOne({ _id: claims.sid, userId: claims.sub, expiresAt: { $gt: new Date() } }),
    User.findById(claims.sub),
  ])
  if (!session || !user) return next(new HttpError(401, 'UNAUTHENTICATED', 'Sign in to continue.'))
  if (!user.emailVerified) return next(new HttpError(403, 'EMAIL_NOT_VERIFIED', 'Verify your email before opening the app.'))

  req.user = user
  req.session = session
  return next()
}

export async function requireHomeAccess(req, _res, next) {
  const home = await Home.findOne({
    _id: req.params.homeId,
    $or: [{ ownerId: req.user._id }, { 'members.userId': req.user._id }],
  })
  if (!home) return next(new HttpError(404, 'HOME_NOT_FOUND', 'This home does not exist or you do not have access to it.'))
  req.home = home
  return next()
}

export async function requireHomeOwner(req, _res, next) {
  const home = await Home.findOne({ _id: req.params.homeId, ownerId: req.user._id })
  if (!home) return next(new HttpError(404, 'HOME_NOT_FOUND', 'This home does not exist or you do not have access to it.'))
  req.home = home
  return next()
}
