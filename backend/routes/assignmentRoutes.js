import { Router } from 'express';
import {
  createAssignment,
  returnAssignment,
  createExpenditure,
  listAssignments,
  listExpenditures,
} from '../controllers/assignmentController.js';
import { authenticateToken } from '../middlewares/authMiddleware.js';
import { authorizeRoles } from '../middlewares/rbacMiddleware.js';

const router = Router();

router.use(authenticateToken);

router.get(
  '/assignments',
  authorizeRoles('ADMIN', 'BASE_COMMANDER'),
  listAssignments
);
router.post(
  '/assignments',
  authorizeRoles('ADMIN', 'BASE_COMMANDER'),
  createAssignment
);
router.patch(
  '/assignments/:id/return',
  authorizeRoles('ADMIN', 'BASE_COMMANDER'),
  returnAssignment
);

router.get(
  '/expenditures',
  authorizeRoles('ADMIN', 'BASE_COMMANDER'),
  listExpenditures
);
router.post(
  '/expenditures',
  authorizeRoles('ADMIN', 'BASE_COMMANDER'),
  createExpenditure
);

export default router;
