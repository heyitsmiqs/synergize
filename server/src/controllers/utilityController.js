import { Appliance, ApplianceCatalog, Provider, ProviderRate, Rate, WaterActivity } from '../models/index.js'
import { getRecommendations, getUtilitySummary } from '../services/estimates.js'
import { fetchRates } from '../services/ratesFetcher.js'
import { monthKey, monthStart, resolveRate } from '../services/rates.js'
import { HttpError } from '../middleware/routeErrors.js'
import { serializeDocument } from '../utils/serialization.js'

export async function listCatalog(_req, res) {
  const catalog = await ApplianceCatalog.find({ isActive: true }).sort({ category: 1, name: 1 }).lean()
  return res.json({ catalog: catalog.map(serializeDocument) })
}

export async function listProviders(req, res) {
  const filter = { isActive: true }
  if (req.validatedQuery?.type) filter.type = req.validatedQuery.type
  const providers = await Provider.find(filter).sort({ type: 1, name: 1 }).lean()
  return res.json({ providers: providers.map(serializeDocument) })
}

export async function listAppliances(req, res) {
  const appliances = await Appliance.find({ homeId: req.home._id }).sort({ createdAt: 1 }).lean()
  return res.json({ appliances: appliances.map(serializeDocument) })
}

export async function createAppliance(req, res) {
  let values = { ...req.body, homeId: req.home._id }
  if (values.catalogId) {
    const item = await ApplianceCatalog.findOne({ _id: values.catalogId, isActive: true })
    if (!item) throw new HttpError(404, 'CATALOG_ITEM_NOT_FOUND', 'This appliance is no longer available in the catalog.')
    values = {
      ...values,
      name: values.name || item.name,
      category: values.category || item.category,
      imageUrl: values.imageUrl || item.image.url,
      ratedWatts: values.ratedWatts ?? item.defaultWatts,
      hoursPerDay: values.hoursPerDay ?? item.defaultHoursPerDay,
      daysPerWeek: values.daysPerWeek ?? item.defaultDaysPerWeek,
      dutyCycle: values.dutyCycle ?? item.defaultDutyCycle,
      settings: values.settings ?? {},
    }
  } else {
    values.catalogId = null
  }
  const appliance = await Appliance.create(values)
  return res.status(201).json({ appliance: serializeDocument(appliance) })
}

export async function updateAppliance(req, res) {
  const appliance = await Appliance.findOne({ _id: req.params.applianceId, homeId: req.home._id })
  if (!appliance) throw new HttpError(404, 'APPLIANCE_NOT_FOUND', 'Appliance not found.')
  Object.assign(appliance, req.body)
  await appliance.save()
  return res.json({ appliance: serializeDocument(appliance) })
}

export async function deleteAppliance(req, res) {
  const result = await Appliance.deleteOne({ _id: req.params.applianceId, homeId: req.home._id })
  if (!result.deletedCount) throw new HttpError(404, 'APPLIANCE_NOT_FOUND', 'Appliance not found.')
  return res.status(204).end()
}

export async function listWaterActivities(req, res) {
  const activities = await WaterActivity.find({ homeId: req.home._id }).sort({ createdAt: 1 }).lean()
  return res.json({ activities: activities.map(serializeDocument) })
}

export async function createWaterActivity(req, res) {
  const activity = await WaterActivity.create({ ...req.body, homeId: req.home._id })
  return res.status(201).json({ activity: serializeDocument(activity) })
}

export async function updateWaterActivity(req, res) {
  const activity = await WaterActivity.findOne({ _id: req.params.activityId, homeId: req.home._id })
  if (!activity) throw new HttpError(404, 'ACTIVITY_NOT_FOUND', 'Water activity not found.')
  Object.assign(activity, req.body)
  await activity.save()
  return res.json({ activity: serializeDocument(activity) })
}

export async function deleteWaterActivity(req, res) {
  const result = await WaterActivity.deleteOne({ _id: req.params.activityId, homeId: req.home._id })
  if (!result.deletedCount) throw new HttpError(404, 'ACTIVITY_NOT_FOUND', 'Water activity not found.')
  return res.status(204).end()
}

export async function electricitySummary(req, res) {
  return res.json({ summary: await getUtilitySummary(req.home, 'electricity') })
}

export async function waterSummary(req, res) {
  return res.json({ summary: await getUtilitySummary(req.home, 'water') })
}

export async function electricityRecommendations(req, res) {
  return res.json(await getRecommendations(req.home, 'electricity'))
}

export async function waterRecommendations(req, res) {
  return res.json(await getRecommendations(req.home, 'water'))
}

export async function listRates(req, res) {
  const type = req.validatedQuery?.type
  const filter = { homeId: req.home._id, ...(type ? { type } : {}) }
  const rates = await Rate.find(filter).sort({ effectiveMonth: -1 }).lean()
  const effectiveTypes = type ? [type] : ['electricity', 'water']
  const effectiveRates = await Promise.all(effectiveTypes.map(async (rateType) => ({
    type: rateType,
    rate: await resolveRate(req.home, rateType),
  })))
  return res.json({ rates: rates.map((rate) => ({ ...serializeDocument(rate), effectiveMonth: monthKey(rate.effectiveMonth) })), effectiveRates })
}

export async function upsertRate(req, res) {
  const { type, effectiveMonth, ...values } = req.body
  const rate = await Rate.findOneAndUpdate(
    { homeId: req.home._id, type, effectiveMonth: monthStart(effectiveMonth) },
    { $set: values, $setOnInsert: { homeId: req.home._id, type, effectiveMonth: monthStart(effectiveMonth) } },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
  )
  return res.json({ rate: { ...serializeDocument(rate), effectiveMonth: monthKey(rate.effectiveMonth) } })
}

export async function deleteRate(req, res) {
  const result = await Rate.deleteOne({ _id: req.params.rateId, homeId: req.home._id })
  if (!result.deletedCount) throw new HttpError(404, 'RATE_NOT_FOUND', 'Rate not found.')
  return res.status(204).end()
}

export async function syncRates(req, res) {
  const type = req.body.type
  const providerId = type === 'electricity' ? req.home.electricityProviderId : req.home.waterProviderId
  if (!providerId) return res.json({ imported: 0, skipped: 0, rates: [] })
  const provider = await Provider.findOne({ _id: providerId, type, isActive: true })
  if (!provider) throw new HttpError(404, 'PROVIDER_NOT_FOUND', 'The selected provider is not available.')
  const fetched = await fetchRates(provider, req.body.fromMonth)
  let imported = 0
  let skipped = 0
  const rates = []
  for (const row of fetched) {
    const effectiveMonth = monthStart(row.effectiveMonth)
    const existing = await ProviderRate.findOne({ providerId, effectiveMonth })
    if (existing?.source === 'manual') {
      skipped += 1
      continue
    }
    const rate = existing || new ProviderRate({ providerId, effectiveMonth })
    rate.ratePerUnit = row.ratePerUnit
    rate.source = row.source
    rate.sourceNote = row.sourceNote
    await rate.save()
    imported += 1
    rates.push(serializeDocument(rate))
  }
  return res.json({ imported, skipped, rates })
}
