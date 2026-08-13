import { Router } from 'express';
import { createTransfer, listTransfers } from '../controllers/transferController.js';
import { authenticateToken } from '../middlewares/authMiddleware.js';
import { authorizeRoles } from '../middlewares/rbacMiddleware.js';

const router = Router();

router.use(authenticateToken);

router.get('/', authorizeRoles('ADMIN', 'BASE_COMMANDER', 'LOGISTICS_OFFICER'), listTransfers);
router.post('/', authorizeRoles('ADMIN', 'LOGISTICS_OFFICER', 'BASE_COMMANDER'), createTransfer);

export default router;
