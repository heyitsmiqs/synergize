import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import cookieParser from 'cookie-parser'
import apiRoutes from './routes/index.js'
import { connectToDatabase } from './config/database.js'
import 'dotenv/config'
import { errorHandler, notFoundHandler } from './middleware/routeErrors.js'

const app = express()
if (process.env.NODE_ENV === 'production') app.set('trust proxy', 1)
app.use(helmet())
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }))
app.use(express.json({ limit: '1mb' }))
app.use(cookieParser())

app.use(async (_req, res, next) => {
  try {
    await connectToDatabase()
    next()
  } catch (error) {
    console.error(`MongoDB connection failed for this request (${error?.name || 'ConnectionError'}).`)
    res.status(503).json({
      error: { code: 'DATABASE_UNAVAILABLE', message: 'The service is temporarily unavailable. Please try again.' },
    })
  }
})

app.get('/api/health', (req, res) => res.json({ ok: true }))
app.use('/api', apiRoutes)
app.use('/api', notFoundHandler)
app.use(errorHandler)

export default app
