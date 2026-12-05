import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { randomBytes, timingSafeEqual } from 'node:crypto'
import { OAuth2Client } from 'google-auth-library'
import { AuthToken, Home, Session, User } from '../models/index.js'
import { HttpError } from '../middleware/routeErrors.js'
import { sendActionEmail } from '../services/email.js'
import { createOpaqueToken, hashToken, signAccessToken, signRefreshToken } from '../utils/tokens.js'
import { serializeDocument, serializeUser } from '../utils/serialization.js'

const refreshCookieName = 'refreshToken'
const refreshCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/api/auth',
}

function setRefreshCookie(res, token, session) {
  const options = { ...refreshCookieOptions }
  if (session.persistent) {
    options.maxAge = Math.max(0, session.expiresAt.getTime() - Date.now())
  }
  res.cookie(refreshCookieName, token, options)
}

function clearRefreshCookie(res) {
  res.clearCookie(refreshCookieName, refreshCookieOptions)
}

async function createActionToken({ userId, type, email, urlPath, subject, heading, message, actionLabel, newEmail }) {
  await AuthToken.deleteMany({ userId, type })
  const token = createOpaqueToken()
  const expiresAt = new Date(Date.now() + (type === 'reset_password' ? 60 : 24 * 60) * 60 * 1000)
  await AuthToken.create({ userId, type, tokenHash: hashToken(token), expiresAt, newEmail })
  const actionUrl = `${process.env.CLIENT_URL.replace(/\/$/, '')}${urlPath}?token=${token}`
  return sendActionEmail({ to: email, subject, heading, message, actionLabel, actionUrl })
}

export async function register(req, res) {
  const body = req.body
  const email = body.email.trim().toLowerCase()
  const [emailExists, usernameExists] = await Promise.all([
    User.exists({ email }),
    User.exists({ username: body.username.toLowerCase() }),
  ])
  if (emailExists) throw new HttpError(409, 'EMAIL_IN_USE', 'An account already uses this email address.')
  if (usernameExists) throw new HttpError(409, 'USERNAME_IN_USE', 'That username is already in use.')

  const now = new Date()
  const verification = await AuthToken.findOneAndUpdate({
    type: 'registration_email',
    email,
    tokenHash: hashToken(body.verificationToken),
    verifiedAt: { $ne: null },
    usedAt: null,
    expiresAt: { $gt: now },
  }, { $set: { usedAt: now } }, { new: true })
  if (!verification) throw new HttpError(403, 'EMAIL_NOT_VERIFIED', 'Verify this email address before completing registration.')

  const user = await User.create({
    email,
    emailVerified: true,
    emailVerifiedAt: verification.verifiedAt,
    username: body.username,
    passwordHash: await bcrypt.hash(body.password, 12),
    firstName: body.firstName,
    middleName: body.middleName,
    lastName: body.lastName,
    suffix: body.suffix,
    gender: body.gender,
    birthdate: body.birthdate,
    address: body.address,
    privacyAcceptedAt: body.privacyAccepted ? new Date() : null,
  })

  return res.status(201).json({
    message: 'Your email is verified. Your account is ready for sign-in.',
    email: user.email,
  })
}

export async function requestRegistrationVerification(req, res) {
  const email = req.body.email.trim().toLowerCase()
  const genericMessage = 'If this address can be used to register, a verification link will be sent shortly.'
  if (await User.exists({ email })) {
    throw new HttpError(409, 'EMAIL_IN_USE', 'An account already uses this email address. Sign in or use a different email.')
  }

  const recent = await AuthToken.exists({
    type: 'registration_email',
    email,
    createdAt: { $gt: new Date(Date.now() - 60_000) },
  })
  if (recent) return res.json({ message: genericMessage })

  await AuthToken.deleteMany({ type: 'registration_email', email })
  const token = createOpaqueToken()
  const challenge = await AuthToken.create({
    type: 'registration_email',
    email,
    tokenHash: hashToken(token),
    expiresAt: new Date(Date.now() + 60 * 60_000),
  })
  const actionUrl = `${process.env.CLIENT_URL.replace(/\/$/, '')}/verify-email?token=${token}`
  try {
    const delivery = await sendActionEmail({
      to: email,
      subject: 'Verify your Synergize email',
      heading: 'Verify your email address',
      message: 'Confirm your email address before continuing your Synergize registration.',
      actionLabel: 'Verify email',
      actionUrl,
    })
    return res.json({ message: genericMessage, ...(delivery.debugUrl ? { debugVerificationUrl: delivery.debugUrl } : {}) })
  } catch (error) {
    await AuthToken.deleteOne({ _id: challenge._id })
    throw error
  }
}

export async function verifyEmail(req, res) {
  const registrationToken = await AuthToken.findOne({
    type: 'registration_email',
    tokenHash: hashToken(req.body.token),
    usedAt: null,
    expiresAt: { $gt: new Date() },
  })
  if (registrationToken) {
    registrationToken.verifiedAt ||= new Date()
    await registrationToken.save()
    return res.json({ message: 'Your email is verified.', flow: 'registration', email: registrationToken.email })
  }

  const authToken = await AuthToken.findOne({
    type: { $in: ['verify_email', 'change_email'] },
    tokenHash: hashToken(req.body.token),
    usedAt: null,
    expiresAt: { $gt: new Date() },
  })
  if (!authToken) throw new HttpError(400, 'INVALID_TOKEN', 'This verification link is invalid or expired.')

  const user = await User.findById(authToken.userId)
  if (!user) throw new HttpError(400, 'INVALID_TOKEN', 'This verification link is invalid or expired.')
  if (authToken.type === 'change_email') {
    const duplicate = await User.exists({ email: authToken.newEmail, _id: { $ne: user._id } })
    if (duplicate) throw new HttpError(409, 'EMAIL_IN_USE', 'That email address is already in use.')
    user.email = authToken.newEmail
    user.pendingEmail = null
  } else {
    user.emailVerified = true
    user.emailVerifiedAt = new Date()
  }
  await user.save()
  authToken.usedAt = new Date()
  await authToken.save()

  return res.json({ message: 'Your email is verified.', flow: 'account', user: serializeUser(user) })
}

export async function resendVerification(req, res) {
  const identifier = req.body.identifier.toLowerCase()
  const user = await User.findOne({ $or: [{ email: identifier }, { username: identifier }] })
  if (user && !user.emailVerified) {
    const recent = await AuthToken.exists({ userId: user._id, type: 'verify_email', createdAt: { $gt: new Date(Date.now() - 60_000) } })
    if (!recent) {
      await createActionToken({
        userId: user._id,
        type: 'verify_email',
        email: user.email,
        urlPath: '/verify-email',
        subject: 'Verify your Synergize email',
        heading: 'Verify your email address',
        message: 'Use this link to verify your Synergize account.',
        actionLabel: 'Verify email',
      })
    }
  }
  return res.json({ message: 'If the account needs verification, a link will be sent shortly.' })
}

async function createSessionAndRespond(req, res, user, persistent, extra = {}) {
  const expiresAt = new Date(Date.now() + (persistent
    ? process.env.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60_000
    : process.env.SESSION_TTL_HOURS * 60 * 60_000))
  const session = await Session.create({
    userId: user._id,
    tokenHash: 'pending',
    persistent,
    userAgent: req.get('user-agent') || '',
    expiresAt,
  })
  const refreshToken = signRefreshToken(user._id, session._id, persistent)
  session.tokenHash = hashToken(refreshToken)
  await session.save()
  setRefreshCookie(res, refreshToken, session)

  const homes = await Home.find({ $or: [{ ownerId: user._id }, { 'members.userId': user._id }] }).sort({ createdAt: 1 })
  return res.json({
    accessToken: signAccessToken(user._id, session._id),
    user: serializeUser(user),
    homes: homes.map(serializeDocument),
    ...extra,
  })
}

async function generateUniqueUsername(email) {
  const localPart = email.split('@')[0].toLowerCase().replace(/[^a-z0-9_.-]/g, '')
  let base = localPart.slice(0, 22)
  if (base.length < 3) base = `${base}user`.slice(0, 10)
  if (!await User.exists({ username: base })) return base

  for (let attempt = 0; attempt < 10; attempt += 1) {
    const suffix = randomBytes(2).toString('hex')
    const candidate = `${base.slice(0, 25)}_${suffix}`
    if (!await User.exists({ username: candidate })) return candidate
  }
  return `user_${randomBytes(4).toString('hex')}`
}

function extractGoogleNames(payload) {
  const fullName = (payload.name || '').trim()
  const parts = fullName ? fullName.split(/\s+/) : []
  const firstName = (payload.given_name || parts[0] || 'Synergize').trim().slice(0, 80)
  const lastName = (payload.family_name || (parts.length > 1 ? parts.slice(1).join(' ') : '') || 'User').trim().slice(0, 80)
  return { firstName, lastName }
}

export async function login(req, res) {
  const identifier = req.body.identifier.toLowerCase()
  const user = await User.findOne({ $or: [{ username: identifier }, { email: identifier }] }).select('+passwordHash')
  if (!user) throw new HttpError(401, 'INVALID_CREDENTIALS', 'Incorrect credentials.')
  if (user.lockUntil && user.lockUntil > new Date()) {
    throw new HttpError(423, 'ACCOUNT_LOCKED', 'This account is temporarily locked. Try again later.')
  }

  if (!user.passwordHash) {
    throw new HttpError(401, 'INVALID_CREDENTIALS', 'Incorrect credentials.')
  }

  const passwordMatches = await bcrypt.compare(req.body.password, user.passwordHash)
  if (!passwordMatches) {
    const failedLoginAttempts = user.failedLoginAttempts + 1
    user.failedLoginAttempts = failedLoginAttempts >= 5 ? 0 : failedLoginAttempts
    user.lockUntil = failedLoginAttempts >= 5 ? new Date(Date.now() + 15 * 60_000) : null
    await user.save()
    throw new HttpError(401, 'INVALID_CREDENTIALS', 'Incorrect credentials.')
  }
  if (!user.emailVerified) throw new HttpError(403, 'EMAIL_NOT_VERIFIED', 'Verify your email before signing in.')

  user.failedLoginAttempts = 0
  user.lockUntil = null
  await user.save()
  return createSessionAndRespond(req, res, user, req.body.remember)
}

export async function googleLogin(req, res) {
  const clientId = process.env.GOOGLE_CLIENT_ID
  if (!clientId) {
    throw new HttpError(503, 'GOOGLE_SSO_NOT_CONFIGURED', 'Google Sign-In is not configured on the server.')
  }

  let payload
  try {
    const client = new OAuth2Client(clientId)
    const ticket = await client.verifyIdToken({ idToken: req.body.credential, audience: clientId })
    payload = ticket.getPayload()
  } catch {
    throw new HttpError(401, 'INVALID_GOOGLE_TOKEN', 'Google sign-in could not be verified. Please try again.')
  }

  if (!payload?.sub || !payload?.email) {
    throw new HttpError(401, 'INVALID_GOOGLE_TOKEN', 'Google sign-in did not provide an email address.')
  }
  if (!payload.email_verified) {
    throw new HttpError(403, 'GOOGLE_EMAIL_UNVERIFIED', 'Your Google account email must be verified.')
  }

  const email = payload.email.trim().toLowerCase()
  const googleId = payload.sub
  let user = await User.findOne({ $or: [{ googleId }, { email }] })
  let isNewUser = false

  if (user) {
    if (user.lockUntil && user.lockUntil > new Date()) {
      throw new HttpError(423, 'ACCOUNT_LOCKED', 'This account is temporarily locked. Try again later.')
    }
    if (!user.googleId) user.googleId = googleId
    if (!user.emailVerified) {
      user.emailVerified = true
      user.emailVerifiedAt = new Date()
    }
    if (!user.profilePicture?.url && payload.picture) {
      user.profilePicture = { url: payload.picture, publicId: '' }
    }
    user.failedLoginAttempts = 0
    user.lockUntil = null
    await user.save()
  } else {
    isNewUser = true
    const username = await generateUniqueUsername(email)
    const { firstName, lastName } = extractGoogleNames(payload)
    user = await User.create({
      email,
      username,
      googleId,
      authProvider: 'google',
      hasPassword: false,
      emailVerified: true,
      emailVerifiedAt: new Date(),
      firstName,
      lastName,
      profilePicture: payload.picture ? { url: payload.picture, publicId: '' } : {},
    })
  }

  return createSessionAndRespond(req, res, user, req.body.remember, { isNewUser })
}

export async function refresh(req, res) {
  const rawToken = req.cookies?.[refreshCookieName]
  if (!rawToken) throw new HttpError(401, 'UNAUTHENTICATED', 'Sign in to continue.')
  let claims
  try {
    claims = jwt.verify(rawToken, process.env.JWT_REFRESH_SECRET)
  } catch {
    clearRefreshCookie(res)
    throw new HttpError(401, 'UNAUTHENTICATED', 'Sign in to continue.')
  }
  if (claims.typ !== 'refresh' || !claims.sid || !claims.sub) {
    clearRefreshCookie(res)
    throw new HttpError(401, 'UNAUTHENTICATED', 'Sign in to continue.')
  }

  const session = await Session.findOne({ _id: claims.sid, userId: claims.sub, expiresAt: { $gt: new Date() } }).select('+tokenHash')
  const submittedHash = Buffer.from(hashToken(rawToken), 'hex')
  const storedHash = session?.tokenHash ? Buffer.from(session.tokenHash, 'hex') : null
  const tokenMatches = storedHash && storedHash.length === submittedHash.length &&
    timingSafeEqual(storedHash, submittedHash)
  if (!session || !tokenMatches) {
    clearRefreshCookie(res)
    throw new HttpError(401, 'UNAUTHENTICATED', 'Sign in to continue.')
  }

  const user = await User.findById(session.userId)
  if (!user?.emailVerified) {
    await Session.deleteOne({ _id: session._id })
    clearRefreshCookie(res)
    throw new HttpError(401, 'UNAUTHENTICATED', 'Sign in to continue.')
  }
  const nextRefreshToken = signRefreshToken(user._id, session._id, session.persistent)
  session.tokenHash = hashToken(nextRefreshToken)
  await session.save()
  setRefreshCookie(res, nextRefreshToken, session)
  return res.json({ accessToken: signAccessToken(user._id, session._id) })
}

export async function logout(req, res) {
  const rawToken = req.cookies?.[refreshCookieName]
  if (rawToken) {
    try {
      const claims = jwt.verify(rawToken, process.env.JWT_REFRESH_SECRET)
      if (claims.typ === 'refresh' && claims.sid && claims.sub) {
        await Session.deleteOne({ _id: claims.sid, userId: claims.sub })
      }
    } catch {
      // Expired or invalid cookies are cleared below.
    }
  }
  clearRefreshCookie(res)
  return res.json({ message: 'Signed out.' })
}

export async function me(req, res) {
  const homes = await Home.find({ $or: [{ ownerId: req.user._id }, { 'members.userId': req.user._id }] }).sort({ createdAt: 1 })
  return res.json({ user: serializeUser(req.user), homes: homes.map(serializeDocument) })
}

export async function forgotPassword(req, res) {
  const identifier = req.body.identifier.toLowerCase()
  const user = await User.findOne({ $or: [{ email: identifier }, { username: identifier }] })
  if (user) {
    await createActionToken({
      userId: user._id,
      type: 'reset_password',
      email: user.email,
      urlPath: '/reset-password',
      subject: 'Reset your Synergize password',
      heading: 'Choose a new password',
      message: 'Use this link within one hour to reset your Synergize password.',
      actionLabel: 'Reset password',
    })
  }
  return res.json({ message: 'If an account matches, a password reset link will be sent.' })
}

export async function resetPassword(req, res) {
  const token = await AuthToken.findOne({
    type: 'reset_password',
    tokenHash: hashToken(req.body.token),
    usedAt: null,
    expiresAt: { $gt: new Date() },
  })
  if (!token) throw new HttpError(400, 'INVALID_TOKEN', 'This password reset link is invalid or expired.')
  const user = await User.findById(token.userId).select('+passwordHash')
  if (!user) throw new HttpError(400, 'INVALID_TOKEN', 'This password reset link is invalid or expired.')

  user.passwordHash = await bcrypt.hash(req.body.password, 12)
  user.hasPassword = true
  user.failedLoginAttempts = 0
  user.lockUntil = null
  await user.save()
  token.usedAt = new Date()
  await token.save()
  await Session.deleteMany({ userId: user._id })
  return res.json({ message: 'Your password has been reset. Sign in with your new password.' })
}
