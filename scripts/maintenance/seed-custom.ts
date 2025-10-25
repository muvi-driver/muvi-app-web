import 'dotenv/config';
import { connectMongo } from '../../src/server/db/connection';
import { seedDatabase } from '../../src/server/db/seed';

async function run() {
  process.env.SEED_MODE = process.env.SEED_MODE || 'custom';
  const connected = await connectMongo();
  if (!connected) {
    console.error('Mongo no conectado. Verifica MONGO_URI en .env');
    process.exit(1);
  }
  await seedDatabase();
  process.exit(0);
}

run().catch((e) => { console.error(e); process.exit(1); });
