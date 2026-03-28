import express from 'express';
import multer from 'multer';
import { uploadStatement } from '../controllers/bankController.js';
import { protect, member } from '../middleware/authMiddleware.js';

const router = express.Router();
const storage = multer.memoryStorage();
const upload = multer({ storage });

router.use(protect);
router.use(member);

router.post('/upload', upload.single('file'), uploadStatement);

export default router;
