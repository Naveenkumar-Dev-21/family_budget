import express from 'express';
import { handleRequest, getFamilyRequests } from '../controllers/adminController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.use(admin);

router.get('/requests', getFamilyRequests);
router.post('/requests/:id', handleRequest);

export default router;
