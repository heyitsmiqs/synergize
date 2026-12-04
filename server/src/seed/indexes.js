
import { connectToDatabase, disconnectFromDatabase } from '../config/database.js'
import { models } from '../models/index.js'

import 'dotenv/config'
import dns from 'node:dns'

dns.setServers(['8.8.8.8', '8.8.4.4'])

function logError(error, depth = 0) {
  if (!error) return

  const indent = '  '.repeat(depth)

  console.error(`${indent}Error: ${error.message || error}`)
  console.error(`${indent}Name: ${error.name || 'Unknown'}`)

  if (error.code !== undefined) {
    console.error(`${indent}MongoDB Code: ${error.code}`)
  }

  if (error.codeName) {
    console.error(`${indent}MongoDB Code Name: ${error.codeName}`)
  }

  if (error.errInfo) {
    console.error(`${indent}Error Info:`, error.errInfo)
  }

  if (error.stack) {
    console.error(`${indent}Stack Trace:\n${error.stack}`)
  }

  if (error.cause) {
    console.error(`${indent}Caused by:`)
    logError(error.cause, depth + 1)
  }
}

async function deleteExistingIndexes(modelName, model) {
  let indexes

  try {
    indexes = await model.collection.indexes()
  } catch (error) {
    if (error.code === 26 || error.codeName === 'NamespaceNotFound') return

    throw new Error(`Failed to retrieve indexes for ${modelName}.`, {
      cause: error,
    })
  }

  for (const index of indexes) {
    if (index.name === '_id_') continue

    try {
      await model.collection.dropIndex(index.name)
    } catch (error) {
      throw new Error(
        `Failed to delete index ${index.name} from ${modelName}.`,
        { cause: error }
      )
    }
  }
}

async function createIndexes() {
  await connectToDatabase()

  for (const [name, model] of Object.entries(models)) {
    await deleteExistingIndexes(name, model)
  }

  for (const [name, model] of Object.entries(models)) {
    try {
      await model.createIndexes()
      console.info(`Created indexes for ${name}.`)
    } catch (error) {
      throw new Error(`Failed to create indexes for model: ${name}`, {
        cause: error,
      })
    }
  }

  console.info('All indexes recreated successfully.')
}

createIndexes()
  .catch((error) => {
    console.error('Index setup failed:')
    logError(error)
    process.exitCode = 1
  })
  .finally(async () => {
    try {
      await disconnectFromDatabase()
    } catch (error) {
      console.error('Database disconnection failed:')
      logError(error)
      process.exitCode = 1
    }
  })
