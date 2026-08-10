import { z } from 'zod';

export const SALE_STATUSES = ['ACTIVE', 'INACTIVE'] as const;
export const TRACK_STATUSES = ['NEW', 'CONTACTED', 'POTENTIAL', 'CLOSED', 'LOST'] as const;
export const TRACK_ACTIVITY_TYPES = ['CREATED', 'UPDATED', 'STATUS_CHANGED', 'NOTE_ADDED'] as const;
export const INSIGHT_PRIORITIES = ['HIGH', 'MEDIUM', 'LOW'] as const;
export const INSIGHT_SOURCES = ['OPENAI', 'HEURISTIC'] as const;
export const USER_ROLES = ['ADMIN', 'MANAGER', 'SALES'] as const;

export const saleStatusSchema = z.enum(SALE_STATUSES);
export const trackStatusSchema = z.enum(TRACK_STATUSES);
export const trackActivityTypeSchema = z.enum(TRACK_ACTIVITY_TYPES);
export const insightPrioritySchema = z.enum(INSIGHT_PRIORITIES);
export const insightSourceSchema = z.enum(INSIGHT_SOURCES);
export const userRoleSchema = z.enum(USER_ROLES);

export const loginInputSchema = z.strictObject({
  email: z.preprocess(
    (value) => (typeof value === 'string' ? value.trim() : value),
    z
      .email()
      .max(254)
      .transform((value) => value.toLowerCase()),
  ),
  password: z.string().min(8).max(128),
});

const optionalEmailSchema = z.email().max(254).optional();
const optionalPhoneSchema = z.string().trim().min(9).max(20).optional();

export const createSaleInputSchema = z.strictObject({
  email: optionalEmailSchema,
  name: z.string().trim().min(2).max(100),
  phone: optionalPhoneSchema,
  status: saleStatusSchema.default('ACTIVE'),
});

export const updateSaleInputSchema = createSaleInputSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0, { message: 'At least one field is required' });

export const createAgencyInputSchema = z.strictObject({
  address: z.string().trim().min(5).max(255),
  area: z.string().trim().min(2).max(100),
  name: z.string().trim().min(2).max(150),
  saleId: z.number().int().positive(),
});

export const updateAgencyInputSchema = createAgencyInputSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0, { message: 'At least one field is required' });

export const createTrackRecordInputSchema = z.strictObject({
  agencyId: z.number().int().positive(),
  customerName: z.string().trim().min(2).max(150),
  expectedRevenue: z.number().finite().nonnegative().max(999_999_999_999.99),
  note: z.string().trim().max(1_000).optional(),
  status: trackStatusSchema.default('NEW'),
});

export const updateTrackRecordInputSchema = createTrackRecordInputSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0, { message: 'At least one field is required' });

export const createTrackActivityInputSchema = z.strictObject({
  message: z.string().trim().min(2).max(500),
});

export const generateOpportunityInsightInputSchema = z.strictObject({
  refresh: z.boolean().default(false),
});

export const opportunityInsightContentSchema = z.strictObject({
  nextActions: z.array(z.string().trim().min(1).max(200)).min(2).max(3),
  priority: insightPrioritySchema,
  risks: z.array(z.string().trim().min(1).max(200)).min(1).max(3),
  summary: z.string().trim().min(1).max(500),
  winProbability: z.number().int().min(0).max(100),
});

export const idParamsSchema = z.strictObject({
  id: z.coerce.number().int().positive(),
});

export const listParamsSchema = z.strictObject({
  limit: z.coerce.number().int().positive().max(100).default(10),
  page: z.coerce.number().int().positive().default(1),
  search: z.string().trim().max(100).default(''),
});

export const csvSearchParamsSchema = z.strictObject({
  search: z.string().trim().max(100).default(''),
});

export const trackRecordExportParamsSchema = csvSearchParamsSchema
  .extend({
    dateFrom: z.iso.date().optional(),
    dateTo: z.iso.date().optional(),
    status: trackStatusSchema.optional(),
  })
  .refine((value) => !value.dateFrom || !value.dateTo || value.dateFrom <= value.dateTo, {
    message: 'dateFrom must be before or equal to dateTo',
    path: ['dateTo'],
  });

export type SaleStatus = z.infer<typeof saleStatusSchema>;
export type TrackRecordStatus = z.infer<typeof trackStatusSchema>;
export type TrackActivityType = z.infer<typeof trackActivityTypeSchema>;
export type InsightPriority = z.infer<typeof insightPrioritySchema>;
export type InsightSource = z.infer<typeof insightSourceSchema>;
export type UserRole = z.infer<typeof userRoleSchema>;
export type LoginInput = z.infer<typeof loginInputSchema>;
export type CreateSaleInput = z.infer<typeof createSaleInputSchema>;
export type UpdateSaleInput = z.infer<typeof updateSaleInputSchema>;
export type CreateAgencyInput = z.infer<typeof createAgencyInputSchema>;
export type UpdateAgencyInput = z.infer<typeof updateAgencyInputSchema>;
export type CreateTrackRecordInput = z.infer<typeof createTrackRecordInputSchema>;
export type UpdateTrackRecordInput = z.infer<typeof updateTrackRecordInputSchema>;
export type CreateTrackActivityInput = z.infer<typeof createTrackActivityInputSchema>;
export type GenerateOpportunityInsightInput = z.infer<typeof generateOpportunityInsightInputSchema>;
export type OpportunityInsightContent = z.infer<typeof opportunityInsightContentSchema>;
export type CsvSearchParams = z.infer<typeof csvSearchParamsSchema>;
export type TrackRecordExportParams = z.infer<typeof trackRecordExportParamsSchema>;

export interface ApiResponse<T> {
  success: true;
  message: string;
  data: T;
}

export interface ApiError {
  success: false;
  message: string;
  errors?: unknown;
}

export interface AuthUser {
  email: string;
  id: number;
  name: string;
  role: UserRole;
  saleId: number | null;
}

export interface ListParams {
  limit?: number;
  page?: number;
  search?: string;
}

export interface PaginationMeta {
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  limit: number;
  page: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResult<T> {
  items: T[];
  pagination: PaginationMeta;
}

export interface SaleAgencySummary {
  area: string;
  id: number;
  name: string;
}

export interface Sale {
  _count?: { agencies: number };
  agencies?: SaleAgencySummary[];
  createdAt: string;
  email?: string | null;
  id: number;
  name: string;
  phone?: string | null;
  status: SaleStatus;
  updatedAt: string;
}

export interface AgencySale {
  email?: string | null;
  id: number;
  name: string;
  phone?: string | null;
  status: SaleStatus;
}

export interface Agency {
  _count?: { trackRecords: number };
  address: string;
  area: string;
  createdAt: string;
  id: number;
  name: string;
  sale?: AgencySale;
  saleId: number;
  updatedAt: string;
}

export interface TrackRecord {
  agency?: Agency;
  agencyId: number;
  createdAt: string;
  customerName: string;
  expectedRevenue: number;
  id: number;
  note?: string | null;
  status: TrackRecordStatus;
  updatedAt: string;
}

export interface TrackActivityActor {
  email: string;
  id: number;
  name: string;
  role: UserRole;
}

export interface TrackActivity {
  actor: TrackActivityActor | null;
  createdAt: string;
  fromStatus: TrackRecordStatus | null;
  id: number;
  message: string;
  toStatus: TrackRecordStatus | null;
  trackRecordId: number;
  type: TrackActivityType;
  userId: number | null;
}

export interface OpportunityInsight extends OpportunityInsightContent {
  cached: boolean;
  generatedAt: string;
  model: string | null;
  source: InsightSource;
  warning?: string;
}

export interface PipelineStage {
  count: number;
  records: TrackRecord[];
  totalExpectedRevenue: number;
}

export interface PipelineData {
  stages: Record<TrackRecordStatus, PipelineStage>;
  totalExpectedRevenue: number;
  totalRecords: number;
}

export type TrackStatus = TrackRecordStatus;

export interface TrackStatusSummary {
  count: number;
  status: string;
}

export interface RevenuePoint {
  label: string;
  value: number;
}

export interface DashboardStats {
  activeSalesCount: number;
  totalAgencies: number;
  totalExpectedRevenue: number;
  totalTrackRecords: number;
  trackRecordsByStatus: Record<TrackStatus, number>;
}
