import { Router } from 'express';
import {
  createTrackRecord,
  deleteTrackRecord,
  getTrackRecordById,
  getTrackRecords,
  updateTrackRecord,
} from '../controllers/trackRecords.controller.js';
import { validateRequest } from '../middlewares/validateRequest.js';
import {
  createTrackRecordSchema,
  idParamSchema,
  listTrackRecordsSchema,
  updateTrackRecordSchema,
} from '../validators/trackRecords.validator.js';

const router = Router();

router.get('/', validateRequest(listTrackRecordsSchema), getTrackRecords);
router.post('/', validateRequest(createTrackRecordSchema), createTrackRecord);
router.get('/:id', validateRequest(idParamSchema), getTrackRecordById);
router.put('/:id', validateRequest(updateTrackRecordSchema), updateTrackRecord);
router.delete('/:id', validateRequest(idParamSchema), deleteTrackRecord);

export default router;
