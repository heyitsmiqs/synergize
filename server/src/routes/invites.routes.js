import { Router } from 'express'
import { endpoint } from '../controllers/apiController.js'
import { requireAuth } from '../middleware/requireAuth.js'
import { validateRequest } from '../middleware/validateRequest.js'
import { inviteAcceptBody, recordParams } from './schemas.js'

const router = Router()
router.post('/:inviteId/accept', requireAuth, validateRequest({
  params: recordParams('inviteId'),
  body: inviteAcceptBody,
}), endpoint('homes.acceptInvite'))

export default router
