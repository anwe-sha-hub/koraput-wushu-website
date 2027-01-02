import cors from 'cors';
import express from 'express';
import { getTrustProxy, getEnquiryConfig } from './config/env.js';
import { createEnquiryNotificationService } from './services/enquiryNotificationService.js';
import { createEnquiryRateLimiter } from './middleware/enquiryRateLimit.js';
import { createEnquiryRouter } from './routes/enquiry.js';
import errorHandler from './middleware/errorHandler.js';
import notFound from './middleware/notFound.js';
import healthRouter from './routes/health.js';
import newsRouter from './routes/news.js';

export function createApp({
  clientUri,
  trustProxy = getTrustProxy(),
  enquiryConfig = getEnquiryConfig(),
  enquiryNotificationService = createEnquiryNotificationService({ config: enquiryConfig }),
  enquiryRateLimiter = createEnquiryRateLimiter(enquiryConfig.rateLimit),
} = {}) {
  if (!clientUri) {
    throw new Error('clientUri is required to configure CORS');
  }

  const app = express();

  app.set('trust proxy', trustProxy);
  app.locals.enquiryConfig = enquiryConfig;
  app.locals.enquiryNotificationService = enquiryNotificationService;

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
  app.use(
    '/api/enquiries',
    createEnquiryRouter({
      rateLimiter: enquiryRateLimiter,
    })
  );
  app.use(notFound);
  app.use(errorHandler);

  return app;
}
