import { Router } from 'express';
import {
  getPaymentConfig,
  createPaymentOrder,
  verifyPayment,
  handleWebhook,
} from '../controllers/paymentController.js';
import { optionalAuthenticateToken } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/config', getPaymentConfig);
router.post('/create-order', optionalAuthenticateToken, createPaymentOrder);
router.post('/verify', optionalAuthenticateToken, verifyPayment);
router.post('/webhook', handleWebhook);

export default router;
