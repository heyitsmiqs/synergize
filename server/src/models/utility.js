import mongoose from 'mongoose'

const { Schema } = mongoose
const objectId = Schema.Types.ObjectId
const mixed = Schema.Types.Mixed
const opts = (collection) => ({ collection, timestamps: true, strict: true, minimize: false })

const settingFieldSchema = new Schema({
  key: { type: String, required: true, trim: true, maxlength: 80 },
  label: { type: String, required: true, trim: true, maxlength: 120 },
  type: { type: String, enum: ['boolean', 'number', 'select', 'text'], required: true },
  default: { type: mixed, default: undefined },
  min: { type: Number, default: undefined },
  max: { type: Number, default: undefined },
  options: { type: [String], default: [] },
}, { _id: false })

const imageSchema = new Schema({
  url: { type: String, trim: true, default: '' },
  publicId: { type: String, trim: true, default: '' },
}, { _id: false })

const applianceCatalogSchema = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  category: { type: String, enum: ['cooling', 'kitchen', 'lighting', 'entertainment', 'laundry', 'other'], required: true },
  image: { type: imageSchema, default: () => ({}) },
  defaultWatts: { type: Number, required: true, min: 0 },
  defaultHoursPerDay: { type: Number, required: true, min: 0, max: 24 },
  defaultDaysPerWeek: { type: Number, required: true, min: 0, max: 7 },
  defaultDutyCycle: { type: Number, min: 0, max: 1, default: 1 },
  icon: { type: String, trim: true, maxlength: 80, default: 'Zap' },
  settingsSchema: { type: [settingFieldSchema], default: [] },
  isActive: { type: Boolean, default: true },
}, opts('appliancecatalog'))
applianceCatalogSchema.index({ name: 1 }, { unique: true })
applianceCatalogSchema.index({ category: 1, isActive: 1 })

const applianceSchema = new Schema({
  homeId: { type: objectId, ref: 'Home', required: true },
  catalogId: { type: objectId, ref: 'ApplianceCatalog', default: null },
  name: { type: String, required: true, trim: true, maxlength: 120 },
  category: { type: String, enum: ['cooling', 'kitchen', 'lighting', 'entertainment', 'laundry', 'other'], required: true },
  imageUrl: { type: String, trim: true, default: '' },
  quantity: { type: Number, required: true, min: 1, max: 1000, validate: Number.isInteger },
  ratedWatts: { type: Number, required: true, min: 0 },
  hoursPerDay: { type: Number, required: true, min: 0, max: 24 },
  daysPerWeek: { type: Number, required: true, min: 0, max: 7 },
  dutyCycle: { type: Number, min: 0, max: 1, default: 1 },
  settings: { type: mixed, default: () => ({}) },
  preferences: { type: mixed, default: () => ({}) },
}, opts('appliances'))
applianceSchema.index({ homeId: 1 })

const waterActivitySchema = new Schema({
  homeId: { type: objectId, ref: 'Home', required: true },
  type: { type: String, enum: ['shower', 'toilet', 'laundry', 'dishwashing', 'cooking_drinking', 'garden', 'cleaning', 'vehicle', 'other'], required: true },
  name: { type: String, required: true, trim: true, maxlength: 120 },
  litersPerUse: { type: Number, required: true, min: 0 },
  usesPerDay: { type: Number, required: true, min: 0, max: 1000 },
  daysPerWeek: { type: Number, min: 0, max: 7, default: 7 },
  perPerson: { type: Boolean, default: false },
  settings: { type: mixed, default: () => ({}) },
}, opts('wateractivities'))
waterActivitySchema.index({ homeId: 1 })

const billSchema = new Schema({
  homeId: { type: objectId, ref: 'Home', required: true },
  type: { type: String, enum: ['electricity', 'water'], required: true },
  billingMonth: {
    type: Date,
    required: true,
    validate: {
      validator: (value) => value instanceof Date && !Number.isNaN(value.valueOf()) &&
        value.getUTCDate() === 1 && value.getUTCHours() === 0 && value.getUTCMinutes() === 0 &&
        value.getUTCSeconds() === 0 && value.getUTCMilliseconds() === 0,
      message: 'billingMonth must be the first day of a UTC month.',
    },
  },
  consumption: { type: Number, required: true, min: 0 },
  amountPhp: { type: Number, required: true, min: 0 },
  notes: { type: String, trim: true, maxlength: 1000, default: '' },
  createdBy: { type: objectId, ref: 'User', required: true },
}, opts('bills'))
billSchema.index({ homeId: 1, type: 1, billingMonth: 1 }, { unique: false })

export const ApplianceCatalog = mongoose.models.ApplianceCatalog || mongoose.model('ApplianceCatalog', applianceCatalogSchema)
export const Appliance = mongoose.models.Appliance || mongoose.model('Appliance', applianceSchema)
export const WaterActivity = mongoose.models.WaterActivity || mongoose.model('WaterActivity', waterActivitySchema)
export const Bill = mongoose.models.Bill || mongoose.model('Bill', billSchema)
