import mongoose from 'mongoose'

const { Schema } = mongoose
const objectId = Schema.Types.ObjectId
const opts = (collection) => ({ collection, timestamps: true, strict: true, minimize: false })
const isUtcMonth = (value) => value instanceof Date &&
  !Number.isNaN(value.valueOf()) && value.getUTCDate() === 1 &&
  value.getUTCHours() === 0 && value.getUTCMinutes() === 0 &&
  value.getUTCSeconds() === 0 && value.getUTCMilliseconds() === 0

const preferencesSchema = new Schema({
  goal: { type: String, enum: ['lower_bill', 'balanced', 'comfort'], default: 'balanced' },
  notes: { type: String, trim: true, maxlength: 1000, default: '' },
}, { _id: false })

const memberSchema = new Schema({
  userId: { type: objectId, ref: 'User', required: true },
  invitedById: { type: objectId, ref: 'User', required: true },
  joinedAt: { type: Date, default: Date.now },
}, { _id: false })

const homeSchema = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  ownerId: { type: objectId, ref: 'User', required: true },
  members: { type: [memberSchema], default: [] },
  occupants: { type: Number, required: true, min: 1, max: 100, validate: Number.isInteger },
  size: {
    value: { type: Number, min: 0, default: null },
    unit: { type: String, enum: ['sqm'], default: 'sqm' },
  },
  address: { type: String, trim: true, maxlength: 300, default: '' },
  electricityEnabled: { type: Boolean, default: true },
  waterEnabled: { type: Boolean, default: true },
  electricityProviderId: { type: objectId, ref: 'Provider', default: null },
  waterProviderId: { type: objectId, ref: 'Provider', default: null },
  preferences: { type: preferencesSchema, default: () => ({}) },
}, opts('homes'))
homeSchema.index({ ownerId: 1 })
homeSchema.index({ 'members.userId': 1 })

const providerSchema = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  type: { type: String, enum: ['electricity', 'water'], required: true },
  region: { type: String, trim: true, maxlength: 150, default: '' },
  isActive: { type: Boolean, default: true },
}, opts('providers'))
providerSchema.index({ type: 1, isActive: 1 })
providerSchema.index({ name: 1, type: 1 }, { unique: true })

const tierSchema = new Schema({
  upToM3: { type: Number, min: 0, required: true },
  ratePerM3: { type: Number, min: 0, required: true },
}, { _id: false })

const providerRateSchema = new Schema({
  providerId: { type: objectId, ref: 'Provider', required: true },
  effectiveMonth: {
    type: Date,
    required: true,
    validate: { validator: isUtcMonth, message: 'effectiveMonth must be the first day of a UTC month.' },
  },
  ratePerUnit: { type: Number, required: true, min: 0 },
  tiers: { type: [tierSchema], default: [] },
  source: { type: String, enum: ['manual', 'api', 'seed'], default: 'manual' },
  sourceNote: { type: String, trim: true, maxlength: 1000, default: '' },
}, opts('providerrates'))
providerRateSchema.index({ providerId: 1, effectiveMonth: 1 }, { unique: true })

const rateSchema = new Schema({
  homeId: { type: objectId, ref: 'Home', required: true },
  type: { type: String, enum: ['electricity', 'water'], required: true },
  effectiveMonth: {
    type: Date,
    required: true,
    validate: { validator: isUtcMonth, message: 'effectiveMonth must be the first day of a UTC month.' },
  },
  ratePerUnit: { type: Number, required: true, min: 0 },
  tiers: { type: [tierSchema], default: [] },
  note: { type: String, trim: true, maxlength: 500, default: '' },
}, opts('rates'))
rateSchema.index({ homeId: 1, type: 1, effectiveMonth: 1 }, { unique: false })

export const Home = mongoose.models.Home || mongoose.model('Home', homeSchema)
export const Provider = mongoose.models.Provider || mongoose.model('Provider', providerSchema)
export const ProviderRate = mongoose.models.ProviderRate || mongoose.model('ProviderRate', providerRateSchema)
export const Rate = mongoose.models.Rate || mongoose.model('Rate', rateSchema)
