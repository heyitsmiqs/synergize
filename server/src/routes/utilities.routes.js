import { Router } from 'express'
import * as utilities from '../controllers/utilityController.js'
import { requireAuth, requireHomeAccess } from '../middleware/requireAuth.js'
import { validateRequest } from '../middleware/validateRequest.js'
import { z } from 'zod'
import {
  applianceBody,
  appliancePatchBody,
  idParams,
  rateBody,
  rateSyncBody,
  utilityQuery,
  waterActivityBody,
  waterActivityPatchBody,
} from './schemas.js'

const router = Router()
const homeId = validateRequest({ params: idParams })
const homeApplianceParams = idParams.extend({ applianceId: z.string().regex(/^[\da-f]{24}$/i) })
const homeActivityParams = idParams.extend({ activityId: z.string().regex(/^[\da-f]{24}$/i) })

router.get('/catalog/appliances', requireAuth, utilities.listCatalog)
router.get('/providers', requireAuth, validateRequest({ query: utilityQuery }), utilities.listProviders)

router.get('/homes/:homeId/appliances', requireAuth, homeId, requireHomeAccess, utilities.listAppliances)
router.post('/homes/:homeId/appliances', requireAuth, validateRequest({ params: idParams, body: applianceBody }), requireHomeAccess, utilities.createAppliance)
router.patch('/homes/:homeId/appliances/:applianceId', requireAuth, validateRequest({ params: homeApplianceParams, body: appliancePatchBody }), requireHomeAccess, utilities.updateAppliance)
router.delete('/homes/:homeId/appliances/:applianceId', requireAuth, validateRequest({ params: homeApplianceParams }), requireHomeAccess, utilities.deleteAppliance)

router.get('/homes/:homeId/water-activities', requireAuth, homeId, requireHomeAccess, utilities.listWaterActivities)
router.post('/homes/:homeId/water-activities', requireAuth, validateRequest({ params: idParams, body: waterActivityBody }), requireHomeAccess, utilities.createWaterActivity)
router.patch('/homes/:homeId/water-activities/:activityId', requireAuth, validateRequest({ params: homeActivityParams, body: waterActivityPatchBody }), requireHomeAccess, utilities.updateWaterActivity)
router.delete('/homes/:homeId/water-activities/:activityId', requireAuth, validateRequest({ params: homeActivityParams }), requireHomeAccess, utilities.deleteWaterActivity)

router.get('/homes/:homeId/electricity/summary', requireAuth, homeId, requireHomeAccess, utilities.electricitySummary)
router.get('/homes/:homeId/water/summary', requireAuth, homeId, requireHomeAccess, utilities.waterSummary)
router.get('/homes/:homeId/electricity/recommendations', requireAuth, homeId, requireHomeAccess, utilities.electricityRecommendations)
router.get('/homes/:homeId/water/recommendations', requireAuth, homeId, requireHomeAccess, utilities.waterRecommendations)

router.get('/homes/:homeId/rates', requireAuth, validateRequest({ params: idParams, query: utilityQuery }), requireHomeAccess, utilities.listRates)
router.put('/homes/:homeId/rates', requireAuth, validateRequest({ params: idParams, body: rateBody }), requireHomeAccess, utilities.upsertRate)
router.delete('/homes/:homeId/rates/:rateId', requireAuth, validateRequest({ params: idParams.extend({ rateId: z.string().regex(/^[\da-f]{24}$/i) }) }), requireHomeAccess, utilities.deleteRate)
router.post('/homes/:homeId/rates/sync', requireAuth, validateRequest({ params: idParams, body: rateSyncBody }), requireHomeAccess, utilities.syncRates)

export default router
