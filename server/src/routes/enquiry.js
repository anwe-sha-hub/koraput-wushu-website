import { Router } from 'express';
import { submitEnquiry } from '../controllers/enquiryController.js';

export function createEnquiryRouter({ rateLimiter }) {
  const router = Router();

  router.post('/', rateLimiter, submitEnquiry);

  return router;
}
