import { Router } from 'express';
import {
  getAdminOverview,
  getAdminUsers,
  updateUserRoleOrStatus,
  getAdminFacilities,
  toggleFacilityVerification,
  getAdminAuditLogs,
} from '../controllers/adminController.js';
import { authenticateToken, requireRole } from '../middleware/authMiddleware.js';

const router = Router();

// All admin routes require ADMIN role
router.use(authenticateToken);
router.use(requireRole('ADMIN'));

router.get('/overview', getAdminOverview);
router.get('/users', getAdminUsers);
router.put('/users/:id/role', updateUserRoleOrStatus);
router.get('/facilities', getAdminFacilities);
router.put('/facilities/:type/:id/verify', toggleFacilityVerification);
router.get('/audit-logs', getAdminAuditLogs);

export default router;

