import mongoose from 'mongoose'
import { config } from './env.js'

let connectionPromise

export async function connectToDatabase() {
  if (mongoose.connection.readyState === 1) return mongoose.connection
  if (connectionPromise) return connectionPromise

  connectionPromise = mongoose.connect(config.MONGODB_URI, {
    serverSelectionTimeoutMS: config.MONGODB_SERVER_SELECTION_TIMEOUT_MS,
    autoIndex: config.NODE_ENV !== 'production',
  })

  try {
    await connectionPromise
    console.info('Connected to MongoDB.')
    return mongoose.connection
  } catch (error) {
    connectionPromise = undefined
    throw error
  }
}

export async function disconnectFromDatabase() {
  connectionPromise = undefined
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect()
    console.info('Disconnected from MongoDB.')
  }
}

mongoose.connection.on('disconnected', () => {
  console.warn('MongoDB connection was lost.')
})

mongoose.connection.on('reconnected', () => {
  console.info('MongoDB connection restored.')
})
