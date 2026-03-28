import express from 'express';
import { createLoan, payEMI, getLoans } from '../controllers/loanController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.post('/', admin, createLoan);
router.get('/', getLoans);
router.post('/:loanId/pay/:emiId', payEMI);

export default router;
