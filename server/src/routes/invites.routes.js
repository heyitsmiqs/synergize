import { Router } from 'express'
import { acceptInvite } from '../controllers/homeController.js'
import { requireAuth } from '../middleware/requireAuth.js'
import { validateRequest } from '../middleware/validateRequest.js'
import { inviteAcceptBody, recordParams } from './schemas.js'

const router = Router()
router.post('/:inviteId/accept', requireAuth, validateRequest({
  params: recordParams('inviteId'),
  body: inviteAcceptBody,
}), acceptInvite)

export default router
