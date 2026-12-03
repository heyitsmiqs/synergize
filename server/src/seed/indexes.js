import { connectToDatabase, disconnectFromDatabase } from '../config/database.js'
import { models, Rate } from '../models/index.js'

async function createIndexes() {
  await connectToDatabase()
  const existingRateIndexes = await Rate.collection.indexes().catch((error) => {
    if (error.code === 26 || error.codeName === 'NamespaceNotFound') return []
    throw error
  })
  for (const index of existingRateIndexes) {
    const rateKeyFields = Object.keys(index.key || {})
    const isHomeScopedRateKey = rateKeyFields.length === 3 && ['homeId', 'type', 'effectiveMonth'].every((field) => rateKeyFields.includes(field))
    if (index.name === '_id_' || !index.unique || isHomeScopedRateKey) continue
    await Rate.collection.dropIndex(index.name)
    console.info(`Removed obsolete rate uniqueness index ${index.name}.`)
  }
  const existingHomeIndexes = await models.Home.collection.indexes().catch((error) => {
    if (error.code === 26 || error.codeName === 'NamespaceNotFound') return []
    throw error
  })
  for (const index of existingHomeIndexes) {
    if (index.name === '_id_' || !index.unique) continue
    await models.Home.collection.dropIndex(index.name)
    console.info(`Removed obsolete unique home-profile index ${index.name}.`)
  }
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
