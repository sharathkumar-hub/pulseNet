import { Router } from 'express';
import {
  getDonors,
  getMyDonorProfile,
  updateMyDonorProfile,
  registerDonor,
  toggleDonorAvailability,
  respondToDonationRequest,
} from '../controllers/donorController.js';
import { authenticateToken, requireRole } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', getDonors);
router.post('/register', registerDonor);

// Authenticated donor routes
router.get('/me', authenticateToken, requireRole('DONOR', 'ADMIN'), getMyDonorProfile);
router.put('/me', authenticateToken, requireRole('DONOR', 'ADMIN'), updateMyDonorProfile);
router.put('/toggle-availability', authenticateToken, requireRole('DONOR', 'ADMIN'), toggleDonorAvailability);
router.put('/:id/toggle-availability', authenticateToken, requireRole('DONOR', 'ADMIN'), toggleDonorAvailability);
router.post('/requests/:requestId/respond', authenticateToken, requireRole('DONOR', 'ADMIN'), respondToDonationRequest);

export default router;
