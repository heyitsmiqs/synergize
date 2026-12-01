import { Router } from 'express'
import { endpoint } from '../controllers/apiController.js'
import { requireAuth } from '../middleware/requireAuth.js'
import { validateRequest } from '../middleware/validateRequest.js'
import { homeBody, homePatchBody, idParams, inviteBody } from './schemas.js'

const router = Router()
const homeId = validateRequest({ params: idParams })

router.get('/', requireAuth, endpoint('homes.list'))
router.post('/', requireAuth, validateRequest({ body: homeBody }), endpoint('homes.create'))
router.get('/:homeId', requireAuth, homeId, endpoint('homes.get'))
router.patch('/:homeId', requireAuth, validateRequest({ params: idParams, body: homePatchBody }), endpoint('homes.update'))
router.delete('/:homeId', requireAuth, homeId, endpoint('homes.delete'))
router.post('/:homeId/invites', requireAuth, validateRequest({ params: idParams, body: inviteBody }), endpoint('homes.createInvite'))

export default router
