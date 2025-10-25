import 'dotenv/config';
import mongoose from 'mongoose';
import { User } from '../../src/server/models/User';
import { Plan } from '../../src/server/models/Plan';

async function run() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.error('MONGO_URI no está definido en .env');
    process.exit(1);
  }
  await mongoose.connect(uri as string);
  const u = await User.deleteMany({});
  const p = await Plan.deleteMany({});
  console.log(`Purgado completado. Users: ${u.deletedCount}, Plans: ${p.deletedCount}`);
  await mongoose.disconnect();
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
