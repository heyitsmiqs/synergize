import { AuthToken, Home, Provider, User } from '../models/index.js'
import { HttpError } from '../middleware/routeErrors.js'
import { deleteHomeData } from '../services/estimates.js'
import { sendActionEmail } from '../services/email.js'
import { createOpaqueToken, hashToken } from '../utils/tokens.js'
import { serializeDocument } from '../utils/serialization.js'

async function validateProvider(type, providerId) {
  if (!providerId) return
  const provider = await Provider.findOne({ _id: providerId, type, isActive: true })
  if (!provider) throw new HttpError(400, 'INVALID_PROVIDER', `Choose an active ${type} provider.`)
}

export async function listHomes(req, res) {
  const homes = await Home.find({ $or: [{ ownerId: req.user._id }, { 'members.userId': req.user._id }] }).sort({ createdAt: 1 })
  return res.json({ homes: homes.map(serializeDocument) })
}

export async function createHome(req, res) {
  const body = req.body
  await Promise.all([
    validateProvider('electricity', body.electricityProviderId),
    validateProvider('water', body.waterProviderId),
  ])
  const home = await Home.create({ ...body, ownerId: req.user._id })
  if (!req.user.defaultHomeId) {
    req.user.defaultHomeId = home._id
    await req.user.save()
  }
  return res.status(201).json({ home: serializeDocument(home) })
}

export async function createOnboardingHome(req, res) {
  const body = req.body
  await Promise.all([
    validateProvider('electricity', body.electricityProviderId),
    validateProvider('water', body.waterProviderId),
  ])
  let home
  if (!req.user.onboardingCompleted) {
    home = await Home.findOne({ ownerId: req.user._id }).sort({ createdAt: 1 })
  }
  if (home) {
    Object.assign(home, body)
    await home.save()
  } else {
    home = await Home.create({ ...body, ownerId: req.user._id })
  }
  if (String(req.user.defaultHomeId) !== String(home._id)) {
    req.user.defaultHomeId = home._id
    await req.user.save()
  }
  return res.status(201).json({ home: serializeDocument(home) })
}

export async function getHome(req, res) {
  return res.json({ home: serializeDocument(req.home) })
}

export async function updateHome(req, res) {
  const body = req.body
  await Promise.all([
    validateProvider('electricity', body.electricityProviderId),
    validateProvider('water', body.waterProviderId),
  ])
  Object.assign(req.home, body)
  await req.home.save()
  return res.json({ home: serializeDocument(req.home) })
}

export async function deleteHome(req, res) {
  const homeId = req.home._id
  await deleteHomeData([homeId])
  await req.home.deleteOne()
  if (String(req.user.defaultHomeId) === String(homeId)) {
    const nextHome = await Home.findOne({ ownerId: req.user._id }).sort({ createdAt: 1 })
    req.user.defaultHomeId = nextHome?._id || null
    await req.user.save()
  }
  return res.status(204).end()
}

export async function createInvite(req, res) {
  const email = req.body.email.toLowerCase()
  if (email === req.user.email) throw new HttpError(400, 'INVALID_INVITEE', 'You cannot invite yourself.')
  if (req.home.members.some((member) => member.userId.equals(req.user._id))) {
    throw new HttpError(409, 'ALREADY_A_MEMBER', 'This account is already a member of the home.')
  }

  const token = createOpaqueToken()
  const invitation = await AuthToken.create({
    userId: req.user._id,
    type: 'home_invite',
    tokenHash: hashToken(token),
    homeId: req.home._id,
    inviteEmail: email,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60_000),
  })
  const actionUrl = `${process.env.CLIENT_URL.replace(/\/$/, '')}/accept-invite?inviteId=${invitation._id}&token=${token}`
  const delivery = await sendActionEmail({
    to: email,
    subject: `Invitation to ${req.home.name} on Synergize`,
    heading: 'You have a home invitation',
    message: `${req.user.firstName} invited you to join ${req.home.name}. Sign in or register with this email address to accept.`,
    actionLabel: 'Accept invitation',
    actionUrl,
  })
  return res.status(201).json({ message: 'Invitation sent.', ...(delivery.debugUrl ? { debugInvitationUrl: delivery.debugUrl } : {}) })
}

export async function acceptInvite(req, res) {
  const invitation = await AuthToken.findOne({
    _id: req.params.inviteId,
    type: 'home_invite',
    tokenHash: hashToken(req.body.token),
    usedAt: null,
    expiresAt: { $gt: new Date() },
  })
  if (!invitation || invitation.inviteEmail !== req.user.email) {
    throw new HttpError(400, 'INVALID_INVITATION', 'This invitation is invalid, expired, or belongs to another email address.')
  }
  const home = await Home.findById(invitation.homeId)
  if (!home) throw new HttpError(404, 'HOME_NOT_FOUND', 'The invited home no longer exists.')
  if (!home.ownerId.equals(req.user._id) && !home.members.some((member) => member.userId.equals(req.user._id))) {
    home.members.push({ userId: req.user._id, invitedById: invitation.userId, joinedAt: new Date() })
    await home.save()
  }
  invitation.usedAt = new Date()
  await invitation.save()
  if (!req.user.defaultHomeId) {
    req.user.defaultHomeId = home._id
    await req.user.save()
  }
  return res.json({ home: serializeDocument(home) })
}
