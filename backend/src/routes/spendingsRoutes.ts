import { Router } from 'express';
import {
  createSpending,
  getSpendingsByDate,
  getSpendingById,
  updateSpending,
  deleteSpending,
  getSpendingsForExport
} from '../controllers/spendingsController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticateToken);

router.post('/', createSpending);
router.get('/', getSpendingsByDate);
router.get('/export', getSpendingsForExport);
router.get('/:id', getSpendingById);
router.put('/:id', updateSpending);
router.delete('/:id', deleteSpending);

export default router;
