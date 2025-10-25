import mongoose from 'mongoose';

export async function connectMongo(): Promise<boolean> {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.warn('MONGO_URI not set. Skipping Mongo connection (dev mode).');
    return false;
  }
  // Basic SRV sanity check to avoid common misconfig like @cluster (should be cluster0.xxx.mongodb.net)
  if (uri.startsWith('mongodb+srv://')) {
    const afterAt = uri.split('@')[1] || '';
    const host = afterAt.split('/')[0] || '';
    if (!host.includes('.')) {
      throw new Error(`Invalid SRV host in MONGO_URI: "${host}". Expected something like cluster0.xxx.mongodb.net`);
    }
  }
  if (mongoose.connection.readyState === 1) return true;
  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 12000,
    connectTimeoutMS: 12000,
  } as any);
  console.log('Mongo connected');
  return true;
}
