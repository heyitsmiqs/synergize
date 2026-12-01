import { Router } from 'express'
import { endpoint } from '../controllers/apiController.js'
import { requireAuth } from '../middleware/requireAuth.js'
import { validateRequest } from '../middleware/validateRequest.js'
import { z } from 'zod'
import {
  applianceBody,
  appliancePatchBody,
  idParams,
  rateBody,
  rateSyncBody,
  recordParams,
  utilityQuery,
  waterActivityBody,
  waterActivityPatchBody,
} from './schemas.js'

const router = Router()
const homeId = validateRequest({ params: idParams })
const homeApplianceParams = idParams.extend({ applianceId: z.string().regex(/^[\da-f]{24}$/i) })
const homeActivityParams = idParams.extend({ activityId: z.string().regex(/^[\da-f]{24}$/i) })

router.use(requireAuth)

router.get('/catalog/appliances', endpoint('catalog.listAppliances'))
router.get('/providers', validateRequest({ query: utilityQuery }), endpoint('providers.list'))

router.get('/homes/:homeId/appliances', homeId, endpoint('appliances.list'))
router.post('/homes/:homeId/appliances', validateRequest({ params: idParams, body: applianceBody }), endpoint('appliances.create'))
router.patch('/homes/:homeId/appliances/:applianceId', validateRequest({ params: homeApplianceParams, body: appliancePatchBody }), endpoint('appliances.update'))
router.delete('/homes/:homeId/appliances/:applianceId', validateRequest({ params: homeApplianceParams }), endpoint('appliances.delete'))

router.get('/homes/:homeId/water-activities', homeId, endpoint('waterActivities.list'))
router.post('/homes/:homeId/water-activities', validateRequest({ params: idParams, body: waterActivityBody }), endpoint('waterActivities.create'))
router.patch('/homes/:homeId/water-activities/:activityId', validateRequest({ params: homeActivityParams, body: waterActivityPatchBody }), endpoint('waterActivities.update'))
router.delete('/homes/:homeId/water-activities/:activityId', validateRequest({ params: homeActivityParams }), endpoint('waterActivities.delete'))

router.get('/homes/:homeId/electricity/summary', homeId, endpoint('electricity.summary'))
router.get('/homes/:homeId/water/summary', homeId, endpoint('water.summary'))
router.get('/homes/:homeId/electricity/recommendations', homeId, endpoint('electricity.recommendations'))
router.get('/homes/:homeId/water/recommendations', homeId, endpoint('water.recommendations'))

router.get('/homes/:homeId/rates', validateRequest({ params: idParams, query: utilityQuery }), endpoint('rates.list'))
router.put('/homes/:homeId/rates', validateRequest({ params: idParams, body: rateBody }), endpoint('rates.upsert'))
router.post('/homes/:homeId/rates/sync', validateRequest({ params: idParams, body: rateSyncBody }), endpoint('rates.sync'))

export default router
