import { Router } from 'express'
import advisorRoutes from './advisor.routes.js'
import authRoutes from './auth.routes.js'
import billRoutes from './bills.routes.js'
import homeRoutes from './homes.routes.js'
import inviteRoutes from './invites.routes.js'
import userRoutes from './users.routes.js'
import utilityRoutes from './utilities.routes.js'

const apiRouter = Router()

apiRouter.use('/auth', authRoutes)
apiRouter.use('/users', userRoutes)
apiRouter.use('/homes', homeRoutes)
apiRouter.use('/invites', inviteRoutes)
apiRouter.use('/', utilityRoutes)
apiRouter.use('/', billRoutes)
apiRouter.use('/', advisorRoutes)

export default apiRouter
