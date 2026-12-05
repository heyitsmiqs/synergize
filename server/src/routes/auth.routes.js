import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import * as auth from '../controllers/authController.js'
import { requireAuth } from '../middleware/requireAuth.js'
import { validateRequest } from '../middleware/validateRequest.js'
import { forgotPasswordBody, googleAuthBody, loginBody, registrationBody, registrationVerificationBody, resetPasswordBody, tokenBody } from './schemas.js'

const router = Router()
const authActionLimiter = rateLimit({
  windowMs: 15 * 60_000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: { code: 'RATE_LIMITED', message: 'Too many account requests. Try again shortly.' } },
})

router.post('/register', authActionLimiter, validateRequest({ body: registrationBody }), auth.register)
router.post('/registration-verification', authActionLimiter, validateRequest({ body: registrationVerificationBody }), auth.requestRegistrationVerification)
router.post('/verify-email', authActionLimiter, validateRequest({ body: tokenBody }), auth.verifyEmail)
router.post('/resend-verification', authActionLimiter, validateRequest({ body: forgotPasswordBody }), auth.resendVerification)
router.post('/login', authActionLimiter, validateRequest({ body: loginBody }), auth.login)
router.post('/google', authActionLimiter, validateRequest({ body: googleAuthBody }), auth.googleLogin)
router.post('/refresh', auth.refresh)
router.post('/logout', auth.logout)
router.get('/me', requireAuth, auth.me)
router.post('/forgot-password', authActionLimiter, validateRequest({ body: forgotPasswordBody }), auth.forgotPassword)
router.post('/reset-password', authActionLimiter, validateRequest({ body: resetPasswordBody }), auth.resetPassword)

export default router
