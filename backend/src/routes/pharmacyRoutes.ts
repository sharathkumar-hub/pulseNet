import { Router } from 'express';
import {
  getPharmacies,
  getPharmacyById,
  getPharmacyInventory,
  getAllMedicines,
  updatePharmacyInventory,
} from '../controllers/pharmacyController.js';
import { optionalAuthenticateToken } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', getPharmacies);
router.get('/medicines', getAllMedicines);
router.get('/:id', getPharmacyById);
router.get('/:id/inventory', getPharmacyInventory);
router.put('/:id/inventory', optionalAuthenticateToken, updatePharmacyInventory);

export default router;
