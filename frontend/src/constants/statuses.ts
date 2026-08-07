export { SALE_STATUSES, TRACK_STATUSES } from '@saletrack/contracts';

export const AGENCY_STATUSES = ['ACTIVE', 'INACTIVE'] as const;

export const STATUS_LABELS: Record<string, string> = {
  ACTIVE: 'Đang hoạt động',
  INACTIVE: 'Tạm ngưng',
  NEW: 'Mới',
  CONTACTED: 'Đã liên hệ',
  POTENTIAL: 'Tiềm năng',
  CLOSED: 'Đã chốt',
  LOST: 'Thất bại',
};
