import { Router } from 'express'
import { endpoint } from '../controllers/apiController.js'
import { requireAuth } from '../middleware/requireAuth.js'
import { validateRequest } from '../middleware/validateRequest.js'
import { deleteAccountBody, passwordChangeBody, profileBody } from './schemas.js'

const router = Router()

router.use(requireAuth)
router.patch('/me', validateRequest({ body: profileBody }), endpoint('users.updateProfile'))
router.patch('/me/password', validateRequest({ body: passwordChangeBody }), endpoint('users.changePassword'))
router.post('/me/avatar', endpoint('users.uploadAvatar'))
router.delete('/me', validateRequest({ body: deleteAccountBody }), endpoint('users.deleteAccount'))

export default router
