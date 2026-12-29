import { config } from './config.js';
import { connectDB } from './db.js';
import { createApp } from './app.js';
import { seedDatabase } from './data/seed.js';

process.on('unhandledRejection', (e) => console.error('Unhandled rejection:', e));

try {
  await connectDB();
} catch (e) {
  console.error(`\nCould not connect to MongoDB at ${config.mongoUri}\n${e.message}\n`);
  console.error('Start MongoDB (e.g. "docker compose up -d") or set MONGO_URI=memory in server/.env for a temporary dev database.');
  process.exit(1);
}
if (config.seedOnStart) await seedDatabase();

createApp().listen(config.port, () => console.log(`API running on http://localhost:${config.port}`));
