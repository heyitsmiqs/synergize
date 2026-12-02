import 'dotenv/config'
import dns from 'node:dns'
import { connectToDatabase, disconnectFromDatabase } from './config/database.js'
import app from './app.js'
import './models/index.js'

dns.setServers(["8.8.8.8", "8.8.4.4"]);

async function startServer() {
  await connectToDatabase()

  const server = app.listen(process.env.PORT, () => {
    console.info(`Synergize API listening on port ${process.env.PORT}.`)
  })

  server.on('error', async (error) => {
    console.error(`Unable to start the HTTP server (${error.code || 'server error'}).`)
    await disconnectFromDatabase().catch(() => {})
    process.exitCode = 1
  })

  let shuttingDown = false
  const shutdown = (signal) => {
    if (shuttingDown) return
    shuttingDown = true
    console.info(`${signal} received; closing the API.`)

    server.close(async (error) => {
      if (error) {
        console.error('The HTTP server did not close cleanly.')
        process.exitCode = 1
      }

      try {
        await disconnectFromDatabase()
      } catch {
        console.error('MongoDB did not close cleanly.')
        process.exitCode = 1
      }
    })
  }

  process.once('SIGINT', () => shutdown('SIGINT'))
  process.once('SIGTERM', () => shutdown('SIGTERM'))

  return server
}

startServer().catch((error) => {
  const reason = error?.name || 'ConnectionError'
  console.error(
    `API startup failed (${reason}). Check MONGODB_URI, database credentials, and network access.`,
  )
  process.exitCode = 1
})

export { startServer }
