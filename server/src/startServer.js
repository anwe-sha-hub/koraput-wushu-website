import { createApp } from './app.js';
import { getServerConfig } from './config/env.js';
import { connectDB } from './config/db.js';

function listen(app, port) {
  return app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
  });
}

export async function startServer({
  config = getServerConfig(),
  connect = connectDB,
  createApplication = createApp,
  listenApplication = listen,
} = {}) {
  await connect(config.mongodbUri);
  const app = createApplication({ clientUri: config.clientUri });
  return listenApplication(app, config.port);
}
