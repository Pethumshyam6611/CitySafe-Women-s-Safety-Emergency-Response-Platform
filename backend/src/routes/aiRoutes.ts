import { Router } from 'express';
import {
  predictDangerZone,
  analyzeRouteSafety,
  getHotspots,
  detectPatterns,
  getPredictionHistory
} from '../controllers/aiController';
import { protect, authorize } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(protect);

router.post('/predict-danger', predictDangerZone);
router.post('/analyze-route', analyzeRouteSafety);
router.get('/hotspots', getHotspots);
router.get('/patterns', authorize('admin'), detectPatterns);
router.get('/history', getPredictionHistory);

export default router;
