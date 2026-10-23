import { Router } from 'express';
import {
  getIdentityStatus,
  initiateIdentityVerification,
} from '../controllers/identityController.js';

const router = Router();

router.get('/status', getIdentityStatus);
router.post('/verify', initiateIdentityVerification);

export default router;
