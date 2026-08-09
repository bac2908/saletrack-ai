import { Router } from 'express';
import {
  createTrackActivity,
  createTrackRecord,
  deleteTrackRecord,
  exportTrackRecords,
  getPipeline,
  getTrackActivities,
  getTrackRecordById,
  getTrackRecords,
  updateTrackRecord,
} from '../controllers/trackRecords.controller.js';
import { validateRequest } from '../middlewares/validateRequest.js';
import {
  createTrackActivitySchema,
  createTrackRecordSchema,
  exportTrackRecordsSchema,
  idParamSchema,
  listTrackRecordsSchema,
  updateTrackRecordSchema,
} from '../validators/trackRecords.validator.js';

const router = Router();

router.get('/pipeline', getPipeline);
router.get('/export', validateRequest(exportTrackRecordsSchema), exportTrackRecords);
router.get('/', validateRequest(listTrackRecordsSchema), getTrackRecords);
router.post('/', validateRequest(createTrackRecordSchema), createTrackRecord);
router.get('/:id/activities', validateRequest(idParamSchema), getTrackActivities);
router.post('/:id/activities', validateRequest(createTrackActivitySchema), createTrackActivity);
router.get('/:id', validateRequest(idParamSchema), getTrackRecordById);
router.put('/:id', validateRequest(updateTrackRecordSchema), updateTrackRecord);
router.delete('/:id', validateRequest(idParamSchema), deleteTrackRecord);

export default router;
