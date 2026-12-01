import { ProviderRate, Rate } from '../models/index.js'

export function monthStart(value = new Date()) {
  if (typeof value === 'string') {
    const match = value.match(/^(\d{4})-(\d{2})$/)
    if (match) return new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, 1))
  }
  const date = new Date(value)
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1))
}

export function monthKey(value) {
  const date = monthStart(value)
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`
}

export async function resolveRate(home, type, effectiveMonth = new Date()) {
  const month = monthStart(effectiveMonth)
  const ownRate = await Rate.findOne({ homeId: home._id, type, effectiveMonth: { $lte: month } })
    .sort({ effectiveMonth: -1 })

  if (ownRate) {
    return {
      type,
      effectiveMonth: monthKey(ownRate.effectiveMonth),
      ratePerUnit: ownRate.ratePerUnit,
      tiers: ownRate.tiers,
      note: ownRate.note,
      source: 'home',
      carriedForward: monthStart(ownRate.effectiveMonth).getTime() !== month.getTime(),
    }
  }

  const providerId = type === 'electricity' ? home.electricityProviderId : home.waterProviderId
  if (!providerId) return null

  const providerRate = await ProviderRate.findOne({ providerId, effectiveMonth: { $lte: month } })
    .sort({ effectiveMonth: -1 })
  if (!providerRate) return null

  return {
    type,
    effectiveMonth: monthKey(providerRate.effectiveMonth),
    ratePerUnit: providerRate.ratePerUnit,
    tiers: providerRate.tiers,
    note: providerRate.sourceNote,
    source: 'provider',
    carriedForward: monthStart(providerRate.effectiveMonth).getTime() !== month.getTime(),
  }
}

export function estimateCost(units, rate) {
  if (!rate || !Number.isFinite(units)) return null
  if (rate.type !== 'water' || !rate.tiers?.length) return units * rate.ratePerUnit

  const tiers = [...rate.tiers].sort((a, b) => a.upToM3 - b.upToM3)
  let remaining = units
  let lowerBound = 0
  let total = 0
  for (const tier of tiers) {
    const band = Math.max(0, Math.min(remaining, tier.upToM3 - lowerBound))
    total += band * tier.ratePerM3
    remaining -= band
    lowerBound = tier.upToM3
    if (remaining <= 0) break
  }
  if (remaining > 0) total += remaining * (tiers.at(-1)?.ratePerM3 ?? rate.ratePerUnit)
  return total
}
