import { Router } from 'express';
import {
  getDashboardMetrics,
  getAvailableStock,
  listBases,
  listEquipmentTypes,
  listAuditLogs,
} from '../controllers/assetController.js';
import { authenticateToken } from '../middlewares/authMiddleware.js';
import { authorizeRoles, enforceBaseScope } from '../middlewares/rbacMiddleware.js';

const router = Router();

router.use(authenticateToken);

router.get(
  '/dashboard',
  authorizeRoles('ADMIN', 'BASE_COMMANDER', 'LOGISTICS_OFFICER'),
  enforceBaseScope,
  getDashboardMetrics
);

router.get(
  '/stock',
  authorizeRoles('ADMIN', 'BASE_COMMANDER', 'LOGISTICS_OFFICER'),
  getAvailableStock
);

router.get('/bases', authorizeRoles('ADMIN', 'BASE_COMMANDER', 'LOGISTICS_OFFICER'), listBases);
router.get(
  '/equipment-types',
  authorizeRoles('ADMIN', 'BASE_COMMANDER', 'LOGISTICS_OFFICER'),
  listEquipmentTypes
);
router.get('/audit-logs', authorizeRoles('ADMIN'), listAuditLogs);

export default router;
