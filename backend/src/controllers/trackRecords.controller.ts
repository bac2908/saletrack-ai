import { trackRecordsService } from '../services/trackRecords.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendCreated, sendSuccess } from '../utils/response.js';

export const getTrackRecords = asyncHandler(async (req, res) => {
  sendSuccess(
    res,
    await trackRecordsService.findAll(res.locals.validatedQuery, req.auth!),
    'Track records retrieved successfully',
  );
});

export const getPipeline = asyncHandler(async (req, res) => {
  sendSuccess(res, await trackRecordsService.getPipeline(req.auth!), 'Pipeline retrieved successfully');
});

export const getTrackActivities = asyncHandler(async (req, res) => {
  sendSuccess(
    res,
    await trackRecordsService.getActivities(Number(req.params.id), req.auth!),
    'Track activities retrieved successfully',
  );
});

export const createTrackActivity = asyncHandler(async (req, res) => {
  sendCreated(
    res,
    await trackRecordsService.addActivity(Number(req.params.id), req.body, req.auth!),
    'Track activity created successfully',
  );
});

export const createTrackRecord = asyncHandler(async (req, res) => {
  sendCreated(res, await trackRecordsService.create(req.body, req.auth!), 'Track record created successfully');
});

export const getTrackRecordById = asyncHandler(async (req, res) => {
  sendSuccess(
    res,
    await trackRecordsService.findById(Number(req.params.id), req.auth!),
    'Track record retrieved successfully',
  );
});

export const updateTrackRecord = asyncHandler(async (req, res) => {
  sendSuccess(
    res,
    await trackRecordsService.update(Number(req.params.id), req.body, req.auth!),
    'Track record updated successfully',
  );
});

export const deleteTrackRecord = asyncHandler(async (req, res) => {
  sendSuccess(
    res,
    await trackRecordsService.remove(Number(req.params.id), req.auth!),
    'Track record deleted successfully',
  );
});
