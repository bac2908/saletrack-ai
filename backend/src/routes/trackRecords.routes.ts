import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import {
  createTrackActivity,
  createTrackRecord,
  deleteTrackRecord,
  exportTrackRecords,
  generateOpportunityInsight,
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
  generateOpportunityInsightSchema,
  idParamSchema,
  listTrackRecordsSchema,
  updateTrackRecordSchema,
} from '../validators/trackRecords.validator.js';

const router = Router();

const insightLimiter = rateLimit({
  identifier: 'opportunity-insight',
  keyGenerator: (req) => `user:${req.auth!.userId}`,
  legacyHeaders: false,
  limit: 12,
  message: { success: false, message: 'Bạn đã tạo quá nhiều insight. Vui lòng thử lại sau.' },
  standardHeaders: 'draft-8',
  windowMs: 15 * 60 * 1000,
});

router.get('/pipeline', getPipeline);
router.get('/export', validateRequest(exportTrackRecordsSchema), exportTrackRecords);
router.get('/', validateRequest(listTrackRecordsSchema), getTrackRecords);
router.post('/', validateRequest(createTrackRecordSchema), createTrackRecord);
router.post(
  '/:id/insight',
  insightLimiter,
  validateRequest(generateOpportunityInsightSchema),
  generateOpportunityInsight,
);
router.get('/:id/activities', validateRequest(idParamSchema), getTrackActivities);
router.post('/:id/activities', validateRequest(createTrackActivitySchema), createTrackActivity);
router.get('/:id', validateRequest(idParamSchema), getTrackRecordById);
router.put('/:id', validateRequest(updateTrackRecordSchema), updateTrackRecord);
router.delete('/:id', validateRequest(idParamSchema), deleteTrackRecord);

export default router;
