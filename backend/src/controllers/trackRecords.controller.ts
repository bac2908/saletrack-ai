import { trackRecordsService } from '../services/trackRecords.service.js';
import { opportunityInsightsService } from '../services/opportunityInsights.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendCreated, sendSuccess } from '../utils/response.js';
import { createCsv, datedFilename, sendCsv } from '../utils/csv.js';

const trackStatusLabels = {
  CLOSED: 'Đã chốt',
  CONTACTED: 'Đã liên hệ',
  LOST: 'Thất bại',
  NEW: 'Mới',
  POTENTIAL: 'Tiềm năng',
} as const;

export const getTrackRecords = asyncHandler(async (req, res) => {
  sendSuccess(
    res,
    await trackRecordsService.findAll(res.locals.validatedQuery, req.auth!),
    'Track records retrieved successfully',
  );
});

export const exportTrackRecords = asyncHandler(async (req, res) => {
  const records = await trackRecordsService.findForExport(res.locals.validatedQuery, req.auth!);
  const csv = createCsv(records, [
    { header: 'Mã Record', value: (record) => `TRX-${record.id.toString().padStart(4, '0')}` },
    { header: 'Khách hàng', value: (record) => record.customerName },
    { header: 'Doanh thu dự kiến', value: (record) => record.expectedRevenue },
    { header: 'Trạng thái', value: (record) => trackStatusLabels[record.status] },
    { header: 'Đại lý', value: (record) => record.agency.name },
    { header: 'Khu vực', value: (record) => record.agency.area },
    { header: 'Sale phụ trách', value: (record) => record.agency.sale.name },
    { header: 'Ghi chú', value: (record) => record.note },
    { header: 'Ngày tạo', value: (record) => record.createdAt },
    { header: 'Cập nhật lần cuối', value: (record) => record.updatedAt },
  ]);
  sendCsv(res, csv, datedFilename('saletrack-track-records'));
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

export const generateOpportunityInsight = asyncHandler(async (req, res) => {
  sendSuccess(
    res,
    await opportunityInsightsService.generate(Number(req.params.id), req.body, req.auth!),
    'Opportunity insight generated successfully',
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
