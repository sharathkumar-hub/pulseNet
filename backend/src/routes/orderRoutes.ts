import { Router } from 'express';
import {
  createOrder,
  getMyOrders,
  getPharmacyOrders,
  getOrderById,
  updateOrderStatus,
} from '../controllers/orderController.js';
import { optionalAuthenticateToken, authenticateToken, requireRole } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/', optionalAuthenticateToken, createOrder);
router.get('/', optionalAuthenticateToken, getMyOrders);
router.get('/my-orders', optionalAuthenticateToken, getMyOrders);
router.get('/pharmacy/:pharmacyId', getPharmacyOrders);
router.get('/:id', optionalAuthenticateToken, getOrderById);
router.patch('/:id/status', optionalAuthenticateToken, updateOrderStatus);

export default router;
