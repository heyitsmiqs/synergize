import { Router } from 'express'
import * as users from '../controllers/userController.js'
import { requireAuth } from '../middleware/requireAuth.js'
import { validateRequest } from '../middleware/validateRequest.js'
import { avatarUpload } from '../middleware/avatarUpload.js'
import { deleteAccountBody, emailChangeBody, passwordChangeBody, profileBody, restartOnboardingBody } from './schemas.js'

const router = Router()

router.use(requireAuth)
router.patch('/me', validateRequest({ body: profileBody }), users.updateProfile)
router.patch('/me/email', validateRequest({ body: emailChangeBody }), users.requestEmailChange)
router.patch('/me/password', validateRequest({ body: passwordChangeBody }), users.changePassword)
router.post('/me/avatar', avatarUpload, users.uploadProfileAvatar)
router.post('/me/restart-onboarding', validateRequest({ body: restartOnboardingBody }), users.restartOnboarding)
router.delete('/me', validateRequest({ body: deleteAccountBody }), users.deleteAccount)

export default router
