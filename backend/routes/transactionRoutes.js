import express from 'express';
import { 
  addTransaction, 
  getTransactions, 
  getPendingTransactions, 
  updateTransaction, 
  deleteTransaction 
} from '../controllers/transactionController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/').post(protect, addTransaction).get(protect, getTransactions);
router.route('/pending').get(protect, getPendingTransactions);
router.route('/:id').put(protect, updateTransaction).delete(protect, deleteTransaction);

export default router;
