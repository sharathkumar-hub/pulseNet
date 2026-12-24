import { Router } from 'express';
import {
  getBloodBanks,
  getBloodBankById,
  getMyBloodBank,
  updateBloodInventory,
  deleteOrZeroBloodGroup,
  getBloodRequests,
} from '../controllers/bloodBankController.js';
import { authenticateToken, requireRole } from '../middleware/authMiddleware.js';

const router = Router();

// Public read routes
router.get('/', getBloodBanks);

// Authenticated facility routes
router.get('/my-facility', authenticateToken, requireRole('BLOOD_BANK', 'HOSPITAL', 'ADMIN'), getMyBloodBank);
router.get('/requests', authenticateToken, requireRole('BLOOD_BANK', 'HOSPITAL', 'ADMIN'), getBloodRequests);
router.put('/:id/inventory', authenticateToken, requireRole('BLOOD_BANK', 'HOSPITAL', 'ADMIN'), updateBloodInventory);
router.delete('/:id/inventory/:bloodGroup', authenticateToken, requireRole('BLOOD_BANK', 'HOSPITAL', 'ADMIN'), deleteOrZeroBloodGroup);

// Public lookup by ID
router.get('/:id', getBloodBankById);

export default router;
