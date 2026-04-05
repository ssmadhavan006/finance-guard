import { Router } from 'express';
import authenticate from '../../middleware/authenticate.js';
import authorize from '../../middleware/authorize.js';
import * as dashController from './dashboard.controller.js';

const router = Router();

router.use(authenticate);

router.get('/summary',    authorize('ANALYST', 'ADMIN'), dashController.summary);
router.get('/categories', authorize('ANALYST', 'ADMIN'), dashController.categories);
router.get('/recent',                                     dashController.recent);
router.get('/trends',     authorize('ANALYST', 'ADMIN'), dashController.trends);

export default router;
