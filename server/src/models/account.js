import mongoose from 'mongoose'

const { Schema } = mongoose
const objectId = Schema.Types.ObjectId
const opts = (collection) => ({ collection, timestamps: true, strict: true, minimize: false })

const pictureSchema = new Schema({
  url: { type: String, trim: true, default: '' },
  publicId: { type: String, trim: true, default: '' },
}, { _id: false })

const userSchema = new Schema({
  email: { type: String, required: true, lowercase: true, trim: true, maxlength: 254 },
  username: { type: String, required: true, lowercase: true, trim: true, minlength: 3, maxlength: 30 },
  passwordHash: { type: String, default: null, select: false },
  googleId: { type: String, trim: true, default: undefined },
  authProvider: { type: String, enum: ['local', 'google'], default: 'local' },
  hasPassword: { type: Boolean, default: true },
  emailVerified: { type: Boolean, default: false, index: true },
  emailVerifiedAt: { type: Date, default: null },
  pendingEmail: { type: String, lowercase: true, trim: true, maxlength: 254, default: null },
  firstName: { type: String, required: true, trim: true, maxlength: 80 },
  middleName: { type: String, trim: true, maxlength: 80, default: '' },
  lastName: { type: String, required: true, trim: true, maxlength: 80 },
  suffix: { type: String, trim: true, maxlength: 20, default: '' },
  nickname: { type: String, trim: true, maxlength: 50, default: '' },
  gender: { type: String, enum: ['female', 'male', 'non-binary', 'prefer-not-to-say'], default: undefined },
  birthdate: { type: Date, default: null },
  address: { type: String, trim: true, maxlength: 300, default: '' },
  profilePicture: { type: pictureSchema, default: () => ({}) },
  preferredTheme: { type: String, enum: ['light', 'dark', 'system'], default: 'system' },
  onboardingCompleted: { type: Boolean, default: false },
  defaultHomeId: { type: objectId, ref: 'Home', default: null },
  failedLoginAttempts: { type: Number, min: 0, default: 0 },
  lockUntil: { type: Date, default: null },
  privacyAcceptedAt: { type: Date, default: null },
}, opts('users'))
userSchema.index({ email: 1 }, { unique: true })
userSchema.index({ username: 1 }, { unique: true })
userSchema.index({ googleId: 1 }, { unique: true, partialFilterExpression: { googleId: { $type: 'string' } } })

const sessionSchema = new Schema({
  userId: { type: objectId, ref: 'User', required: true },
  tokenHash: { type: String, required: true, select: false },
  persistent: { type: Boolean, default: false },
  userAgent: { type: String, trim: true, maxlength: 500, default: '' },
  expiresAt: { type: Date, required: true },
}, opts('sessions'))
sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })
sessionSchema.index({ tokenHash: 1 }, { unique: true })
sessionSchema.index({ userId: 1 })

const authTokenSchema = new Schema({
  userId: { type: objectId, ref: 'User', default: null },
  type: { type: String, enum: ['verify_email', 'change_email', 'reset_password', 'home_invite', 'registration_email'], required: true },
  tokenHash: { type: String, required: true, select: false },
  email: { type: String, lowercase: true, trim: true, maxlength: 254, default: null },
  newEmail: { type: String, lowercase: true, trim: true, maxlength: 254, default: null },
  inviteEmail: { type: String, lowercase: true, trim: true, maxlength: 254, default: null },
  homeId: { type: objectId, ref: 'Home', default: null },
  expiresAt: { type: Date, required: true },
  usedAt: { type: Date, default: null },
  verifiedAt: { type: Date, default: null },
}, opts('authtokens'))
authTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })
authTokenSchema.index({ userId: 1, type: 1 })
authTokenSchema.index({ email: 1, type: 1 })
authTokenSchema.index({ tokenHash: 1 }, { unique: true })

export const User = mongoose.models.User || mongoose.model('User', userSchema)
export const Session = mongoose.models.Session || mongoose.model('Session', sessionSchema)
export const AuthToken = mongoose.models.AuthToken || mongoose.model('AuthToken', authTokenSchema)
