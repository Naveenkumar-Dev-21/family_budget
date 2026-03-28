import express from 'express';
import { setBudget, getBudgets } from '../controllers/budgetController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.post('/', admin, setBudget); // Only admins can set/update budgets
router.get('/', getBudgets);

export default router;
