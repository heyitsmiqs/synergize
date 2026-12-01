import { Router } from 'express'
import { endpoint } from '../controllers/apiController.js'
import { requireAuth } from '../middleware/requireAuth.js'
import { validateRequest } from '../middleware/validateRequest.js'
import { billBody, billPatchBody, idParams, recordParams, utilityQuery } from './schemas.js'

const router = Router()
router.use(requireAuth)

router.get('/homes/:homeId/bills', validateRequest({ params: idParams, query: utilityQuery }), endpoint('bills.list'))
router.post('/homes/:homeId/bills', validateRequest({ params: idParams, body: billBody }), endpoint('bills.create'))
router.patch('/bills/:billId', validateRequest({ params: recordParams('billId'), body: billPatchBody }), endpoint('bills.update'))
router.delete('/bills/:billId', validateRequest({ params: recordParams('billId') }), endpoint('bills.delete'))

export default router
