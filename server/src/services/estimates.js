import { Appliance, AdvisorConversation, AdvisorMessage, AuthToken, Bill, Rate, WaterActivity } from '../models/index.js'
import { estimateCost, monthStart, resolveRate } from './rates.js'

const DAYS_PER_MONTH = 365 / 12

export const estimateApplianceKwhPerDay = (item) =>
  item.quantity * (item.ratedWatts / 1000) * item.hoursPerDay *
  (item.daysPerWeek / 7) * item.dutyCycle

export const estimateActivityLitersPerDay = (item, occupants) =>
  item.litersPerUse * item.usesPerDay * ((item.daysPerWeek ?? 7) / 7) *
  (item.perPerson ? occupants : 1)

export async function getUtilitySummary(home, type, effectiveMonth = new Date()) {
  const month = monthStart(effectiveMonth)
  if (type === 'electricity') {
    const [appliances, latestBill, rate] = await Promise.all([
      Appliance.find({ homeId: home._id }).lean(),
      Bill.findOne({ homeId: home._id, type }).sort({ billingMonth: -1 }).lean(),
      resolveRate(home, type, month),
    ])
    const dailyKwh = appliances.reduce((sum, item) => sum + estimateApplianceKwhPerDay(item), 0)
    const monthlyKwh = dailyKwh * DAYS_PER_MONTH
    return {
      type,
      currentMonth: `${month.getUTCFullYear()}-${String(month.getUTCMonth() + 1).padStart(2, '0')}`,
      dailyKwh,
      monthlyKwh,
      estimatedBillPhp: estimateCost(monthlyKwh, rate),
      rate,
      applianceCount: appliances.length,
      appliances: appliances.map((item) => ({ id: String(item._id), name: item.name, monthlyKwh: estimateApplianceKwhPerDay(item) * DAYS_PER_MONTH })),
      latestBill: latestBill ? { ...latestBill, id: String(latestBill._id) } : null,
      monthDays: DAYS_PER_MONTH,
    }
  }

  const [activities, latestBill, rate] = await Promise.all([
    WaterActivity.find({ homeId: home._id }).lean(),
    Bill.findOne({ homeId: home._id, type }).sort({ billingMonth: -1 }).lean(),
    resolveRate(home, type, month),
  ])
  const dailyLiters = activities.reduce((sum, item) => sum + estimateActivityLitersPerDay(item, home.occupants), 0)
  const monthlyM3 = dailyLiters * DAYS_PER_MONTH / 1000
  return {
    type,
    currentMonth: `${month.getUTCFullYear()}-${String(month.getUTCMonth() + 1).padStart(2, '0')}`,
    dailyLiters,
    monthlyM3,
    estimatedBillPhp: estimateCost(monthlyM3, rate),
    rate,
    activityCount: activities.length,
    activities: activities.map((item) => ({ id: String(item._id), name: item.name, dailyLiters: estimateActivityLitersPerDay(item, home.occupants) })),
    latestBill: latestBill ? { ...latestBill, id: String(latestBill._id) } : null,
    monthDays: DAYS_PER_MONTH,
  }
}

export async function getRecommendations(home, type) {
  const summary = await getUtilitySummary(home, type)
  const recommendations = []

  if (type === 'electricity') {
    const biggest = [...summary.appliances].sort((a, b) => b.monthlyKwh - a.monthlyKwh)[0]
    if (biggest) {
      recommendations.push({
        id: 'highest-electricity-use',
        title: `Review your ${biggest.name} usage`,
        detail: `It contributes an estimated ${biggest.monthlyKwh.toFixed(1)} kWh per month. Check its hours and settings to see whether you can reduce use.`,
      })
    }
    if (!summary.rate) recommendations.push({ id: 'add-electricity-rate', title: 'Add your electricity rate', detail: 'Enter a provider or home rate to estimate your monthly bill.' })
    if (!summary.applianceCount) recommendations.push({ id: 'add-appliances', title: 'Add your appliances', detail: 'Your estimate will be more useful once you add the appliances in this home.' })
  } else {
    const biggest = [...summary.activities].sort((a, b) => b.dailyLiters - a.dailyLiters)[0]
    if (biggest) {
      recommendations.push({
        id: 'highest-water-use',
        title: `Review ${biggest.name.toLowerCase()}`,
        detail: `It contributes an estimated ${biggest.dailyLiters.toFixed(0)} liters per day. Check frequency and fixture settings for possible savings.`,
      })
    }
    if (!summary.rate) recommendations.push({ id: 'add-water-rate', title: 'Add your water rate', detail: 'Enter a provider or home rate to estimate your monthly bill.' })
    if (!summary.activityCount) recommendations.push({ id: 'add-water-activities', title: 'Add water activities', detail: 'Add household activities to estimate daily water use.' })
  }

  if (summary.latestBill && summary.estimatedBillPhp > 0) {
    const variance = (summary.latestBill.amountPhp - summary.estimatedBillPhp) / summary.estimatedBillPhp
    if (Math.abs(variance) >= 0.25) {
      recommendations.push({ id: 'compare-estimate', title: 'Compare your estimate with the latest bill', detail: 'There is a notable difference. Review your usage details and the bill month before drawing conclusions.', variance })
    }
  }

  return { type, recommendations, generatedAt: new Date().toISOString() }
}

export async function buildAdvisorSnapshot(home) {
  const currentMonth = monthStart(new Date())
  const [electricity, water, bills] = await Promise.all([
    getUtilitySummary(home, 'electricity', currentMonth),
    getUtilitySummary(home, 'water', currentMonth),
    Bill.find({ homeId: home._id }).sort({ billingMonth: -1 }).limit(6).lean(),
  ])

  return {
    occupants: home.occupants,
    size: home.size,
    rates: { electricity: electricity.rate, water: water.rate },
    appliances: electricity.appliances,
    electricityEstimate: { dailyKwh: electricity.dailyKwh, monthlyKwh: electricity.monthlyKwh },
    waterActivities: water.activities,
    waterEstimate: { dailyLiters: water.dailyLiters, monthlyM3: water.monthlyM3 },
    recentBills: bills.map(({ type, billingMonth, consumption, amountPhp }) => ({ type, billingMonth, consumption, amountPhp })),
  }
}

export async function deleteHomeData(homeIds) {
  if (!homeIds.length) return
  const homeFilter = { homeId: { $in: homeIds } }
  const conversations = await AdvisorConversation.find(homeFilter).select('_id').lean()
  const conversationIds = conversations.map(({ _id }) => _id)
  await Promise.all([
    Appliance.deleteMany(homeFilter),
    WaterActivity.deleteMany(homeFilter),
    Rate.deleteMany(homeFilter),
    Bill.deleteMany(homeFilter),
    AuthToken.deleteMany({ homeId: { $in: homeIds } }),
    conversationIds.length ? AdvisorMessage.deleteMany({ conversationId: { $in: conversationIds } }) : Promise.resolve(),
  ])
  await AdvisorConversation.deleteMany(homeFilter)
}
