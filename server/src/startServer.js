import { createApp } from './app.js';
import { getServerConfig, getTrustProxy } from './config/env.js';
import { connectDB } from './config/db.js';
import Enquiry from './models/Enquiry.js';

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
  const trustProxy = config.trustProxy ?? getTrustProxy();
  await connect(config.mongodbUri);
  await Enquiry.init();
  const app = createApplication({
    clientUri: config.clientUri,
    trustProxy,
  });
  return listenApplication(app, config.port);
}
