import { Router } from 'express';
import authenticate from '../../middleware/authenticate.js';
import authorize from '../../middleware/authorize.js';
import * as userController from './users.controller.js';

const router = Router();

// All user routes require authentication
router.use(authenticate);

router.get('/',             authorize('ADMIN'),   userController.getAll);
router.get('/:id',                                userController.getById);   // self-check is in controller
router.patch('/:id/role',   authorize('ADMIN'),   userController.updateRole);
router.patch('/:id/status', authorize('ADMIN'),   userController.updateStatus);
router.delete('/:id',       authorize('ADMIN'),   userController.remove);

export default router;
