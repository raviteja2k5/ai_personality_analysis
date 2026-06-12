import express from 'express';
import { analyzeDocument, getAnalyses, getAnalysisById } from '../controllers/analysis.controller';
import { protect } from '../middleware/auth.middleware';

const router = express.Router();

router.post('/', protect, analyzeDocument);
router.get('/', protect, getAnalyses);
router.get('/:id', protect, getAnalysisById);

export default router;
