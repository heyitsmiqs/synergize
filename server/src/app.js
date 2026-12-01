import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import cookieParser from 'cookie-parser'
import apiRoutes from './routes/index.js'
import { errorHandler, notFoundHandler } from './middleware/routeErrors.js'

const app = express()
app.use(helmet())
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }))
app.use(express.json({ limit: '1mb' }))
app.use(cookieParser())

app.get('/api/health', (req, res) => res.json({ ok: true }))
app.use('/api', apiRoutes)
app.use('/api', notFoundHandler)
app.use(errorHandler)

export default app
