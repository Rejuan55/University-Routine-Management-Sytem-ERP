import mongoose from 'mongoose';
import { config } from './config.js';

let memoryServer = null;

export async function connectDB() {
  let uri = config.mongoUri;
  if (uri === 'memory') {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri('kyau_routine');
    console.log('Using in-memory MongoDB (data is lost on restart)');
  }
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
  console.log('MongoDB connected');
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) await memoryServer.stop();
}
