import { Router } from 'express';
import {
  getNotifications,
  markAsRead,
  getUnreadCount
} from '../controllers/notificationController';
import { protect } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(protect);

router.get('/', getNotifications);
router.get('/unread-count', getUnreadCount);
router.put('/:id/read', markAsRead);

export default router;
