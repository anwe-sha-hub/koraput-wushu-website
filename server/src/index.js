import 'dotenv/config';
import { startServer } from './startServer.js';

startServer().catch((error) => {
  console.error('Server startup failed:', error.message);
  process.exit(1);
});
