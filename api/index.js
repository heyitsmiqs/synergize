import 'dotenv/config'
import app from '../server/src/app.js'
import { connectToDatabase } from '../server/src/config/database.js'

export default async function handler(req, res) {
  try {
    await connectToDatabase()
    return app(req, res)
  } catch (error) {
    console.error(`Vercel API request could not connect to MongoDB (${error?.name || 'ConnectionError'}).`)
    if (!res.headersSent) {
      return res.status(503).json({
        error: { code: 'DATABASE_UNAVAILABLE', message: 'The service is temporarily unavailable. Please try again.' },
      })
    }
    return undefined
  }
}
