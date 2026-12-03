import { Router } from 'express'
import * as homes from '../controllers/homeController.js'
import { requireAuth, requireHomeAccess, requireHomeOwner } from '../middleware/requireAuth.js'
import { validateRequest } from '../middleware/validateRequest.js'
import { homeBody, homePatchBody, idParams, inviteBody } from './schemas.js'

const router = Router()
const homeId = validateRequest({ params: idParams })

router.get('/', requireAuth, homes.listHomes)
router.post('/', requireAuth, validateRequest({ body: homeBody }), homes.createHome)
router.post('/onboarding', requireAuth, validateRequest({ body: homeBody }), homes.createOnboardingHome)
router.get('/:homeId', requireAuth, homeId, requireHomeAccess, homes.getHome)
router.patch('/:homeId', requireAuth, validateRequest({ params: idParams, body: homePatchBody }), requireHomeOwner, homes.updateHome)
router.delete('/:homeId', requireAuth, homeId, requireHomeOwner, homes.deleteHome)
router.post('/:homeId/invites', requireAuth, validateRequest({ params: idParams, body: inviteBody }), requireHomeOwner, homes.createInvite)

export default router
