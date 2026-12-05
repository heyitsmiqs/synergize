import bcrypt from 'bcrypt'
import { AdvisorConversation, AdvisorMessage, AuthToken, Home, Session, User } from '../models/index.js'

import cloudinary, { uploadAvatar } from '../config/cloudinary.js'
import { deleteHomeData } from '../services/estimates.js'
import { sendActionEmail } from '../services/email.js'
import { createOpaqueToken, hashToken } from '../utils/tokens.js'
import { serializeUser } from '../utils/serialization.js'
import { HttpError } from '../middleware/routeErrors.js'

export async function updateProfile(req, res) {
  const patch = { ...req.body }
  delete patch.privacyAccepted
  if (patch.username) patch.username = patch.username.toLowerCase()
  Object.assign(req.user, patch)
  if (req.body.privacyAccepted) req.user.privacyAcceptedAt ||= new Date()
  await req.user.save()
  return res.json({ user: serializeUser(req.user) })
}

export async function requestEmailChange(req, res) {
  const nextEmail = req.body.email.toLowerCase()
  if (nextEmail === req.user.email) throw new HttpError(400, 'EMAIL_UNCHANGED', 'Enter a different email address.')
  const existingUser = await User.exists({ email: nextEmail, _id: { $ne: req.user._id } })
  if (existingUser) throw new HttpError(409, 'EMAIL_IN_USE', 'That email address is already in use.')

  await AuthToken.deleteMany({ userId: req.user._id, type: 'change_email' })
  const token = createOpaqueToken()
  await AuthToken.create({
    userId: req.user._id,
    type: 'change_email',
    tokenHash: hashToken(token),
    newEmail: nextEmail,
    expiresAt: new Date(Date.now() + 24 * 60 * 60_000),
  })
  req.user.pendingEmail = nextEmail
  await req.user.save()
  const actionUrl = `${process.env.CLIENT_URL.replace(/\/$/, '')}/verify-email?token=${token}&action=change-email`
  const delivery = await sendActionEmail({
    to: nextEmail,
    subject: 'Confirm your new Synergize email',
    heading: 'Confirm your new email address',
    message: 'Use this link to change the email address on your Synergize account.',
    actionLabel: 'Confirm email',
    actionUrl,
  })
  return res.json({ message: 'Check the new email address for a confirmation link.', ...(delivery.debugUrl ? { debugVerificationUrl: delivery.debugUrl } : {}) })
}

async function verifyAccountAction(user, body) {
  if (user.passwordHash) {
    if (!body.password || !await bcrypt.compare(body.password, user.passwordHash)) {
      throw new HttpError(400, 'INCORRECT_PASSWORD', 'The password is incorrect.')
    }
    return
  }
  if (!body.confirmEmail || body.confirmEmail.trim().toLowerCase() !== user.email) {
    throw new HttpError(400, 'CONFIRMATION_MISMATCH', 'Enter your account email address to confirm.')
  }
}

export async function changePassword(req, res) {
  const user = await User.findById(req.user._id).select('+passwordHash')
  if (user.passwordHash) {
    if (!req.body.currentPassword || !await bcrypt.compare(req.body.currentPassword, user.passwordHash)) {
      throw new HttpError(400, 'INCORRECT_PASSWORD', 'The current password is incorrect.')
    }
  }
  user.passwordHash = await bcrypt.hash(req.body.newPassword, 12)
  user.hasPassword = true
  await user.save()
  await Session.deleteMany({ userId: user._id, _id: { $ne: req.session._id } })
  return res.json({ message: 'Password updated.', user: serializeUser(user) })
}

export async function uploadProfileAvatar(req, res) {
  if (!req.file) throw new HttpError(400, 'AVATAR_REQUIRED', 'Choose an image to upload.')
  if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
    throw new HttpError(503, 'AVATAR_STORAGE_NOT_CONFIGURED', 'Profile image storage is not configured.')
  }
  let result
  try {
    result = await uploadAvatar(req.file.buffer)
    if (!result?.secure_url || !result?.public_id) throw new Error('Cloudinary returned an incomplete upload result.')
  } catch (error) {
    console.error('Cloudinary avatar upload failed:', {
      name: error?.name || 'UploadError',
      httpCode: error?.http_code || error?.statusCode,
      message: error?.message || 'No error message provided.',
    })
    throw new HttpError(502, 'AVATAR_UPLOAD_FAILED', 'The profile photo could not be uploaded. Please try again.')
  }
  const oldPublicId = req.user.profilePicture?.publicId
  req.user.profilePicture = { url: result.secure_url, publicId: result.public_id }
  try {
    await req.user.save()
  } catch (error) {
    await cloudinary.uploader.destroy(result.public_id).catch(() => {})
    throw error
  }
  if (oldPublicId) await cloudinary.uploader.destroy(oldPublicId).catch(() => {})
  return res.json({ user: serializeUser(req.user) })
}

export async function deleteAccount(req, res) {
  const user = await User.findById(req.user._id).select('+passwordHash')
  await verifyAccountAction(user, req.body)

  const homes = await Home.find({ ownerId: user._id }).select('_id').lean()
  const homeIds = homes.map(({ _id }) => _id)
  await deleteHomeData(homeIds)
  const conversations = await AdvisorConversation.find({ userId: user._id }).select('_id').lean()
  const conversationIds = conversations.map(({ _id }) => _id)
  if (user.profilePicture?.publicId && process.env.CLOUDINARY_API_SECRET) {
    await cloudinary.uploader.destroy(user.profilePicture.publicId).catch(() => {})
  }
  await User.deleteOne({ _id: user._id })
  await Promise.all([
    conversationIds.length ? AdvisorMessage.deleteMany({ conversationId: { $in: conversationIds } }) : Promise.resolve(),
    AdvisorConversation.deleteMany({ userId: user._id }),
    Home.deleteMany({ ownerId: user._id }),
    Home.updateMany({ 'members.userId': user._id }, { $pull: { members: { userId: user._id } } }),
    Session.deleteMany({ userId: user._id }),
    AuthToken.deleteMany({ userId: user._id }),
  ])
  res.clearCookie('refreshToken', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/api/auth',
  })
  return res.status(204).end()
}

export async function restartOnboarding(req, res) {
  const user = await User.findById(req.user._id).select('+passwordHash')
  await verifyAccountAction(user, req.body)

  const homes = await Home.find({ ownerId: user._id }).select('_id').lean()
  const homeIds = homes.map(({ _id }) => _id)
  await deleteHomeData(homeIds)
  const conversations = await AdvisorConversation.find({ userId: user._id }).select('_id').lean()
  const conversationIds = conversations.map(({ _id }) => _id)
  await Promise.all([
    conversationIds.length ? AdvisorMessage.deleteMany({ conversationId: { $in: conversationIds } }) : Promise.resolve(),
    AdvisorConversation.deleteMany({ userId: user._id }),
    Home.deleteMany({ ownerId: user._id }),
    Home.updateMany({ 'members.userId': user._id }, { $pull: { members: { userId: user._id } } }),
    AuthToken.deleteMany({ type: 'home_invite', $or: [{ userId: user._id }, { homeId: { $in: homeIds } }] }),
  ])

  user.defaultHomeId = null
  user.nickname = ''
  user.onboardingCompleted = false
  await user.save()
  return res.json({ user: serializeUser(user) })
}
