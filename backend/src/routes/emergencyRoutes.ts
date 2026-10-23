import { Router } from 'express';
import {
  getNearbyResources,
  createEmergencyRequest,
  getMyEmergencyRequests,
} from '../controllers/emergencyController.js';
import { optionalAuthenticateToken } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/nearby', getNearbyResources);
router.post('/', optionalAuthenticateToken, createEmergencyRequest);
router.get('/my-requests', optionalAuthenticateToken, getMyEmergencyRequests);

export default router;
