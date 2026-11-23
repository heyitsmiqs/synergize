import 'dotenv/config'
import mongoose from 'mongoose'
import app from './app.js'
import dns from 'dns'

dns.setServers(['8.8.8.8', '8.8.4.4']);

export async function connectToMongoDB() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("You successfully connected to MongoDB!");
    return mongoose;
  } catch (err) {
    console.dir(err);
  }
}

export async function disconnectFromMongoDB() {
  await mongoose.connection.close();
}

connectToMongoDB();
const port = process.env.PORT || 5000
app.listen(port, () => console.log(`API on ${port}`))