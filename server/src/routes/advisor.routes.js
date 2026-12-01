import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import * as advisor from '../controllers/advisorController.js'
import { requireAuth, requireHomeAccess } from '../middleware/requireAuth.js'
import { validateRequest } from '../middleware/validateRequest.js'
import { advisorMessageBody, idParams } from './schemas.js'
import { z } from 'zod'

const router = Router()
const advisorLimiter = rateLimit({
  windowMs: 60 * 60_000,
  limit: 20,
  keyGenerator: (req) => String(req.user._id),
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: { code: 'RATE_LIMITED', message: 'The hourly AI Advisor limit has been reached. Try again later.' } },
})

router.get('/homes/:homeId/advisor/conversations', requireAuth, validateRequest({ params: idParams }), requireHomeAccess, advisor.listConversations)
router.get('/homes/:homeId/advisor/conversations/:conversationId', requireAuth, validateRequest({ params: idParams.extend({ conversationId: z.string().regex(/^[\da-f]{24}$/i) }) }), requireHomeAccess, advisor.getConversation)
router.post('/homes/:homeId/advisor/messages', requireAuth, validateRequest({ params: idParams, body: advisorMessageBody }), requireHomeAccess, advisorLimiter, advisor.sendMessage)

export default router
