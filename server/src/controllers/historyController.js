import { Bill, Home } from '../models/index.js'
import { HttpError } from '../middleware/routeErrors.js'
import { resolveRate, monthKey, monthStart } from '../services/rates.js'
import { serializeDocument } from '../utils/serialization.js'

async function accessibleBill(billId, userId) {
  const bill = await Bill.findById(billId)
  if (!bill) throw new HttpError(404, 'BILL_NOT_FOUND', 'Bill not found.')
  const home = await Home.findOne({
    _id: bill.homeId,
    $or: [{ ownerId: userId }, { 'members.userId': userId }],
  })
  if (!home) throw new HttpError(404, 'BILL_NOT_FOUND', 'Bill not found.')
  return bill
}

export async function listBills(req, res) {
  const filter = { homeId: req.home._id }
  if (req.validatedQuery?.type) filter.type = req.validatedQuery.type
  const bills = await Bill.find(filter).sort({ billingMonth: -1, type: 1 }).lean()
  const result = await Promise.all(bills.map(async (bill) => {
    const rate = await resolveRate(req.home, bill.type, bill.billingMonth)
    return {
      ...serializeDocument(bill),
      billingMonth: monthKey(bill.billingMonth),
      effectiveRate: bill.consumption > 0 ? bill.amountPhp / bill.consumption : null,
      postedRate: rate,
    }
  }))
  return res.json({ bills: result })
}

export async function createBill(req, res) {
  const { billingMonth, ...values } = req.body
  const bill = await Bill.create({
    ...values,
    homeId: req.home._id,
    createdBy: req.user._id,
    billingMonth: monthStart(billingMonth),
  })
  return res.status(201).json({ bill: { ...serializeDocument(bill), billingMonth: monthKey(bill.billingMonth) } })
}

export async function updateBill(req, res) {
  const bill = await accessibleBill(req.params.billId, req.user._id)
  const changes = { ...req.body }
  if (changes.billingMonth) changes.billingMonth = monthStart(changes.billingMonth)
  Object.assign(bill, changes)
  await bill.save()
  return res.json({ bill: { ...serializeDocument(bill), billingMonth: monthKey(bill.billingMonth) } })
}

export async function deleteBill(req, res) {
  const bill = await accessibleBill(req.params.billId, req.user._id)
  await bill.deleteOne()
  return res.status(204).end()
}
