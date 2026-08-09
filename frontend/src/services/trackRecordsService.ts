import { api } from './api';
import type {
  CreateTrackActivityInput,
  CreateTrackRecordInput,
  GenerateOpportunityInsightInput,
  OpportunityInsight,
  PipelineData,
  TrackActivity,
  TrackRecordExportParams,
  UpdateTrackRecordInput,
} from '@saletrack/contracts';
import type { TrackRecord } from '../types/trackRecord';
import type { ListParams, PaginatedResult } from '../types/api';

export type TrackRecordPayload = CreateTrackRecordInput;

export const trackRecordsService = {
  exportCsv: (params?: Partial<TrackRecordExportParams>) => api.download('/track-records/export', params),
  getAll: (params?: ListParams) => api.get<PaginatedResult<TrackRecord>>('/track-records', params),
  getPipeline: () => api.get<PipelineData>('/track-records/pipeline'),
  getById: (id: number) => api.get<TrackRecord>(`/track-records/${id}`),
  getActivities: (id: number) => api.get<TrackActivity[]>(`/track-records/${id}/activities`),
  generateInsight: (id: number, payload: Partial<GenerateOpportunityInsightInput> = {}) =>
    api.post<OpportunityInsight>(`/track-records/${id}/insight`, payload),
  addActivity: (id: number, payload: CreateTrackActivityInput) =>
    api.post<TrackActivity>(`/track-records/${id}/activities`, payload),
  create: (payload: TrackRecordPayload) => api.post<TrackRecord>('/track-records', payload),
  update: (id: number, payload: UpdateTrackRecordInput) => api.put<TrackRecord>(`/track-records/${id}`, payload),
  remove: (id: number) => api.delete<TrackRecord>(`/track-records/${id}`),
};
