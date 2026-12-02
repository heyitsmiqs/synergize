import mongoose from 'mongoose'

let connectionPromise

export async function connectToDatabase() {
  if (mongoose.connection.readyState === 1) return mongoose.connection
  if (connectionPromise) return connectionPromise

  const options = {
    serverSelectionTimeoutMS: Number(process.env.MONGODB_SERVER_SELECTION_TIMEOUT_MS) || 10_000,
    maxPoolSize: Number(process.env.MONGODB_MAX_POOL_SIZE) || 5,
    autoIndex: process.env.NODE_ENV !== 'production',
  }
  if (process.env.DB_NAME?.trim()) options.dbName = process.env.DB_NAME.trim()
  connectionPromise = mongoose.connect(process.env.MONGODB_URI, options)

  try {
    await connectionPromise
    console.info('Connected to MongoDB.')
    return mongoose.connection
  } catch (error) {
    connectionPromise = undefined
    console.error(`MongoDB connection failed (${error?.name || 'ConnectionError'}).`)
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
  connectionPromise = undefined
  console.warn('MongoDB connection was lost.')
})

mongoose.connection.on('reconnected', () => {
  console.info('MongoDB connection restored.')
})
