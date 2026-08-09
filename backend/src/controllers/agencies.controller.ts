import { agenciesService } from '../services/agencies.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendCreated, sendSuccess } from '../utils/response.js';
import { createCsv, datedFilename, sendCsv } from '../utils/csv.js';

export const getAgencies = asyncHandler(async (req, res) => {
  sendSuccess(
    res,
    await agenciesService.findAll(res.locals.validatedQuery, req.auth!),
    'Agencies retrieved successfully',
  );
});

export const exportAgencies = asyncHandler(async (req, res) => {
  const agencies = await agenciesService.findForExport(res.locals.validatedQuery, req.auth!);
  const csv = createCsv(agencies, [
    { header: 'Mã đại lý', value: (agency) => agency.id },
    { header: 'Tên đại lý', value: (agency) => agency.name },
    { header: 'Địa chỉ', value: (agency) => agency.address },
    { header: 'Khu vực', value: (agency) => agency.area },
    { header: 'Sale phụ trách', value: (agency) => agency.sale.name },
    { header: 'Email Sale', value: (agency) => agency.sale.email },
    { header: 'Số Track Record', value: (agency) => agency._count.trackRecords },
    { header: 'Ngày tạo', value: (agency) => agency.createdAt },
  ]);
  sendCsv(res, csv, datedFilename('saletrack-agencies'));
});

export const createAgency = asyncHandler(async (req, res) => {
  sendCreated(res, await agenciesService.create(req.body), 'Agency created successfully');
});

export const getAgencyById = asyncHandler(async (req, res) => {
  sendSuccess(res, await agenciesService.findById(Number(req.params.id), req.auth!), 'Agency retrieved successfully');
});

export const updateAgency = asyncHandler(async (req, res) => {
  sendSuccess(res, await agenciesService.update(Number(req.params.id), req.body), 'Agency updated successfully');
});

export const deleteAgency = asyncHandler(async (req, res) => {
  sendSuccess(res, await agenciesService.remove(Number(req.params.id)), 'Agency deleted successfully');
});
