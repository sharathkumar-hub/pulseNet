import { Router } from 'express';
import {
  getDonors,
  registerDonor,
  toggleDonorAvailability,
} from '../controllers/donorController.js';
import { optionalAuthenticateToken } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', getDonors);
router.post('/', optionalAuthenticateToken, registerDonor);
router.put('/:id/availability', optionalAuthenticateToken, toggleDonorAvailability);

export default router;
