import { dashboardService } from '../services/dashboard.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';

export const getDashboardStats = asyncHandler(async (_req, res) => {
  sendSuccess(res, await dashboardService.getStats(), 'Dashboard stats retrieved successfully');
});
