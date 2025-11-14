import { Router } from 'express';
import {
  createSOS,
  createIncident,
  getIncidents,
  getMyIncidents,
  getNearbyIncidents,
  updateIncident,
  deleteIncident
} from '../controllers/incidentController';
import { protect, authorize } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(protect);

// User routes
router.post('/sos', createSOS);
router.post('/', createIncident);
router.get('/my', getMyIncidents);
router.get('/nearby', getNearbyIncidents);
router.put('/:id', updateIncident);
router.delete('/:id', deleteIncident);

// Admin routes
router.get('/', authorize('admin'), getIncidents);

export default router;
