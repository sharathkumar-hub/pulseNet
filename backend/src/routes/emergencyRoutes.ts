import { Router } from 'express';
import {
  getNearbyResources,
  createEmergencyRequest,
  getMyEmergencyRequests,
  updateEmergencyStatus,
} from '../controllers/emergencyController.js';
import { optionalAuthenticateToken } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/nearby', getNearbyResources);
router.post('/', optionalAuthenticateToken, createEmergencyRequest);
router.get('/my-requests', optionalAuthenticateToken, getMyEmergencyRequests);
router.put('/:id/status', optionalAuthenticateToken, updateEmergencyStatus);

export default router;
