import { Router } from 'express';
import {
  getBloodBanks,
  getBloodBankById,
  updateBloodInventory,
} from '../controllers/bloodBankController.js';
import { optionalAuthenticateToken } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', getBloodBanks);
router.get('/:id', getBloodBankById);
router.put('/:id/inventory', optionalAuthenticateToken, updateBloodInventory);

export default router;
