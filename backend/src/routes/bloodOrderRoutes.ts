import { Router } from 'express';
import {
  getBloodOrders,
  getBloodOrderById,
  createBloodOrder,
  advanceOrderStage,
} from '../controllers/bloodOrderController.js';
import { optionalAuthenticateToken } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', getBloodOrders);
router.get('/:id', getBloodOrderById);
router.post('/', optionalAuthenticateToken, createBloodOrder);
router.patch('/:id/stage', optionalAuthenticateToken, advanceOrderStage);

export default router;
