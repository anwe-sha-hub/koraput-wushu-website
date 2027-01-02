import cors from 'cors';
import express from 'express';
import errorHandler from './middleware/errorHandler.js';
import notFound from './middleware/notFound.js';
import healthRouter from './routes/health.js';
import newsRouter from './routes/news.js';

export function createApp({ clientUri }) {
  if (!clientUri) {
    throw new Error('clientUri is required to configure CORS');
  }

  const app = express();

  app.use(
    cors({
      origin(origin, callback) {
        callback(null, origin === clientUri);
      },
    })
  );
  app.use(express.json());
  app.use('/api/health', healthRouter);
  app.use('/api/news', newsRouter);
  app.use(notFound);
  app.use(errorHandler);

  return app;
}
