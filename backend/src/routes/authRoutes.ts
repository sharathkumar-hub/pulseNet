import { Router } from 'express';
import {
  register,
  login,
  getMe,
  updateProfile,
  logout,
  getOAuthStatus,
  initiateOAuth,
} from '../controllers/authController.js';
import { authenticateToken } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', authenticateToken, getMe);
router.put('/profile', authenticateToken, updateProfile);
router.post('/logout', logout);
router.get('/oauth-status', getOAuthStatus);
router.get('/oauth/:provider', initiateOAuth);

export default router;
