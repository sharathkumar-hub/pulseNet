import { Router } from 'express';
import {
  getPharmacies,
  getPharmacyById,
  getPharmacyInventory,
  getMyPharmacy,
  getAllMedicines,
  addMedicine,
  updateMedicine,
  deleteMedicine,
  getMyPharmacyOrders,
  updatePharmacyInventory,
} from '../controllers/pharmacyController.js';
import { authenticateToken, optionalAuthenticateToken, requireRole } from '../middleware/authMiddleware.js';

const router = Router();

// Public routes
router.get('/', getPharmacies);
router.get('/medicines', getAllMedicines);

// Authenticated Pharmacist & Admin endpoints
router.get('/my-pharmacy', authenticateToken, requireRole('PHARMACY', 'ADMIN'), getMyPharmacy);
router.get('/my-orders', authenticateToken, requireRole('PHARMACY', 'ADMIN'), getMyPharmacyOrders);
router.post('/inventory', authenticateToken, requireRole('PHARMACY', 'ADMIN'), addMedicine);
router.put('/inventory/:id', authenticateToken, requireRole('PHARMACY', 'ADMIN'), updateMedicine);
router.delete('/inventory/:id', authenticateToken, requireRole('PHARMACY', 'ADMIN'), deleteMedicine);

// ID-based endpoints
router.get('/:id', getPharmacyById);
router.get('/:id/inventory', getPharmacyInventory);
router.put('/:id/inventory', optionalAuthenticateToken, updatePharmacyInventory);

export default router;
