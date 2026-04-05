import { Router } from 'express';
import authenticate from '../../middleware/authenticate.js';
import authorize from '../../middleware/authorize.js';
import validate from '../../middleware/validate.js';
import * as recordController from './records.controller.js';
import { createRecordSchema, updateRecordSchema } from './records.schema.js';

const router = Router();

router.use(authenticate);

router.post('/',      authorize('ANALYST', 'ADMIN'), validate(createRecordSchema), recordController.create);
router.get('/',                                                                    recordController.getAll);
router.get('/:id',                                                                 recordController.getOne);
router.patch('/:id',  authorize('ANALYST', 'ADMIN'), validate(updateRecordSchema), recordController.update);
router.delete('/:id', authorize('ADMIN'),                                          recordController.remove);

export default router;
