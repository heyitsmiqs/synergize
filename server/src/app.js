import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import cookieParser from 'cookie-parser'
import apiRoutes from './routes/index.js'
import { errorHandler, notFoundHandler } from './middleware/routeErrors.js'
import { config } from './config/env.js'

const app = express()
if (config.NODE_ENV === 'production') app.set('trust proxy', 1)
app.use(helmet())
app.use(cors({ origin: config.CLIENT_URL, credentials: true }))
app.use(express.json({ limit: '1mb' }))
app.use(cookieParser())

app.get('/api/health', (req, res) => res.json({ ok: true }))
app.use('/api', apiRoutes)
app.use('/api', notFoundHandler)
app.use(errorHandler)

export default app
