import { Router } from 'express';
import { getNewsDetail, getNewsList } from '../controllers/newsController.js';

const router = Router();

router.get('/', getNewsList);
router.get('/:identifier', getNewsDetail);

export default router;
