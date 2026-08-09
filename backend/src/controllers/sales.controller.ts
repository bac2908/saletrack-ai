import { salesService } from '../services/sales.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendCreated, sendSuccess } from '../utils/response.js';
import { createCsv, datedFilename, sendCsv } from '../utils/csv.js';

export const getSales = asyncHandler(async (req, res) => {
  sendSuccess(res, await salesService.findAll(res.locals.validatedQuery, req.auth!), 'Sales retrieved successfully');
});

export const exportSales = asyncHandler(async (req, res) => {
  const sales = await salesService.findForExport(res.locals.validatedQuery, req.auth!);
  const csv = createCsv(sales, [
    { header: 'Mã Sale', value: (sale) => sale.id },
    { header: 'Tên Sale', value: (sale) => sale.name },
    { header: 'Điện thoại', value: (sale) => sale.phone },
    { header: 'Email', value: (sale) => sale.email },
    { header: 'Trạng thái', value: (sale) => (sale.status === 'ACTIVE' ? 'Đang hoạt động' : 'Tạm ngưng') },
    { header: 'Số đại lý', value: (sale) => sale._count.agencies },
    { header: 'Ngày tạo', value: (sale) => sale.createdAt },
  ]);
  sendCsv(res, csv, datedFilename('saletrack-sales'));
});

export const createSale = asyncHandler(async (req, res) => {
  sendCreated(res, await salesService.create(req.body), 'Sale created successfully');
});

export const getSaleById = asyncHandler(async (req, res) => {
  sendSuccess(res, await salesService.findById(Number(req.params.id), req.auth!), 'Sale retrieved successfully');
});

export const updateSale = asyncHandler(async (req, res) => {
  sendSuccess(res, await salesService.update(Number(req.params.id), req.body), 'Sale updated successfully');
});

export const deleteSale = asyncHandler(async (req, res) => {
  sendSuccess(res, await salesService.remove(Number(req.params.id)), 'Sale deleted successfully');
});
