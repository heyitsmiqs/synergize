import { Router } from 'express'
import { endpoint } from '../controllers/apiController.js'
import { requireAuth } from '../middleware/requireAuth.js'
import { validateRequest } from '../middleware/validateRequest.js'
import { forgotPasswordBody, loginBody, registrationBody, resetPasswordBody, tokenBody } from './schemas.js'

const router = Router()

router.post('/register', validateRequest({ body: registrationBody }), endpoint('auth.register'))
router.post('/verify-email', validateRequest({ body: tokenBody }), endpoint('auth.verifyEmail'))
router.post('/resend-verification', validateRequest({ body: forgotPasswordBody }), endpoint('auth.resendVerification'))
router.post('/login', validateRequest({ body: loginBody }), endpoint('auth.login'))
router.post('/refresh', endpoint('auth.refresh'))
router.post('/logout', endpoint('auth.logout'))
router.get('/me', requireAuth, endpoint('auth.me'))
router.post('/forgot-password', validateRequest({ body: forgotPasswordBody }), endpoint('auth.forgotPassword'))
router.post('/reset-password', validateRequest({ body: resetPasswordBody }), endpoint('auth.resetPassword'))

export default router
