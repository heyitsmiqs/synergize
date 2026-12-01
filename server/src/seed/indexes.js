import { connectToDatabase, disconnectFromDatabase } from '../config/database.js'
import { models } from '../models/index.js'

async function createIndexes() {
  await connectToDatabase()
  for (const [name, model] of Object.entries(models)) {
    await model.createIndexes()
    console.info(`Created indexes for ${name}.`)
  }
}

createIndexes()
  .catch((error) => {
    console.error(`Index setup failed (${error?.name || 'Error'}).`)
    process.exitCode = 1
  })
  .finally(() => disconnectFromDatabase().catch(() => {}))
