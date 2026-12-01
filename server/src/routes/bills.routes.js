import { Router } from 'express'
import * as bills from '../controllers/historyController.js'
import { requireAuth, requireHomeAccess } from '../middleware/requireAuth.js'
import { validateRequest } from '../middleware/validateRequest.js'
import { billBody, billPatchBody, idParams, recordParams, utilityQuery } from './schemas.js'

const router = Router()

router.get('/homes/:homeId/bills', requireAuth, validateRequest({ params: idParams, query: utilityQuery }), requireHomeAccess, bills.listBills)
router.post('/homes/:homeId/bills', requireAuth, validateRequest({ params: idParams, body: billBody }), requireHomeAccess, bills.createBill)
router.patch('/bills/:billId', requireAuth, validateRequest({ params: recordParams('billId'), body: billPatchBody }), bills.updateBill)
router.delete('/bills/:billId', requireAuth, validateRequest({ params: recordParams('billId') }), bills.deleteBill)

export default router
