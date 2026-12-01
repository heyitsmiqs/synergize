import { connectToDatabase, disconnectFromDatabase } from '../config/database.js'
import { ApplianceCatalog, Provider } from '../models/index.js'

const providers = [
  { name: 'Meralco', type: 'electricity', region: 'Metro Manila and nearby provinces' },
  { name: 'Maynilad', type: 'water', region: 'West Zone, Metro Manila' },
  { name: 'Manila Water', type: 'water', region: 'East Zone, Metro Manila' },
]

const applianceCatalog = [
  { name: 'Air conditioner', category: 'cooling', defaultWatts: 750, defaultHoursPerDay: 4, defaultDaysPerWeek: 7, defaultDutyCycle: 0.7, icon: 'Wind' },
  { name: 'Refrigerator', category: 'kitchen', defaultWatts: 90, defaultHoursPerDay: 24, defaultDaysPerWeek: 7, defaultDutyCycle: 0.3, icon: 'Refrigerator' },
  { name: 'Electric fan', category: 'cooling', defaultWatts: 50, defaultHoursPerDay: 8, defaultDaysPerWeek: 7, defaultDutyCycle: 1, icon: 'Fan' },
  { name: 'LED lights', category: 'lighting', defaultWatts: 10, defaultHoursPerDay: 5, defaultDaysPerWeek: 7, defaultDutyCycle: 1, icon: 'Lightbulb' },
  { name: 'Television', category: 'entertainment', defaultWatts: 80, defaultHoursPerDay: 7, defaultDaysPerWeek: 7, defaultDutyCycle: 1, icon: 'Tv' },
  { name: 'Laptop', category: 'entertainment', defaultWatts: 65, defaultHoursPerDay: 8, defaultDaysPerWeek: 7, defaultDutyCycle: 1, icon: 'Laptop' },
]

async function seed() {
  await connectToDatabase()
  for (const provider of providers) {
    await Provider.updateOne(
      { name: provider.name, type: provider.type },
      { $set: { region: provider.region, isActive: true } },
      { upsert: true },
    )
  }
  for (const item of applianceCatalog) {
    const { name, ...values } = item
    await ApplianceCatalog.updateOne(
      { name },
      { $set: { ...values, image: { url: '' }, settingsSchema: [], isActive: true } },
      { upsert: true },
    )
  }
  console.info(`Seeded ${providers.length} providers and ${applianceCatalog.length} appliance catalog entries.`)
}

seed()
  .catch((error) => {
    console.error(`Database seeding failed (${error?.name || 'Error'}).`)
    process.exitCode = 1
  })
  .finally(() => disconnectFromDatabase().catch(() => {}))
