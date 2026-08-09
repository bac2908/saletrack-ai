import { api } from './api';
import type { CreateAgencyInput, CsvSearchParams, UpdateAgencyInput } from '@saletrack/contracts';
import type { Agency } from '../types/agency';
import type { ListParams, PaginatedResult } from '../types/api';

export type AgencyPayload = CreateAgencyInput;

export const agenciesService = {
  exportCsv: (params?: Partial<CsvSearchParams>) => api.download('/agencies/export', params),
  getAll: (params?: ListParams) => api.get<PaginatedResult<Agency>>('/agencies', params),
  getById: (id: number) => api.get<Agency>(`/agencies/${id}`),
  create: (payload: AgencyPayload) => api.post<Agency>('/agencies', payload),
  update: (id: number, payload: UpdateAgencyInput) => api.put<Agency>(`/agencies/${id}`, payload),
  remove: (id: number) => api.delete<Agency>(`/agencies/${id}`),
};
