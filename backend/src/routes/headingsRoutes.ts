import { Router } from 'express';
import {
  getAllHeadings,
  createHeading,
  deleteHeading,
  updateHeadingOrder
} from '../controllers/headingsController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticateToken);

router.get('/', getAllHeadings);
router.post('/', createHeading);
router.delete('/:id', deleteHeading);
router.put('/:id/order', updateHeadingOrder);

export default router;
