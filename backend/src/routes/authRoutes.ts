import { Router } from 'express';
import { register, login, getMe, updateProfile, updateLocation } from '../controllers/authController';
import { protect } from '../middleware/auth';

const router = Router();

// Public routes
router.post('/register', register);
router.post('/login', login);

// Protected routes
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);
router.put('/location', protect, updateLocation);

export default router;
