import { Router } from 'express'
import { endpoint } from '../controllers/apiController.js'
import { requireAuth } from '../middleware/requireAuth.js'
import { validateRequest } from '../middleware/validateRequest.js'
import { advisorMessageBody, idParams } from './schemas.js'

const router = Router()
router.use(requireAuth)

router.get('/homes/:homeId/advisor/conversations', validateRequest({ params: idParams }), endpoint('advisor.listConversations'))
router.post('/homes/:homeId/advisor/messages', validateRequest({ params: idParams, body: advisorMessageBody }), endpoint('advisor.sendMessage'))

export default router
