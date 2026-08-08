import {
  createTrackActivityInputSchema,
  createTrackRecordInputSchema,
  idParamsSchema,
  listParamsSchema,
  updateTrackRecordInputSchema,
} from '@saletrack/contracts';
import { z } from 'zod';

export const idParamSchema = z.object({ params: idParamsSchema });

export const listTrackRecordsSchema = z.object({ query: listParamsSchema });

export const createTrackRecordSchema = z.object({ body: createTrackRecordInputSchema });

export const updateTrackRecordSchema = z.object({
  body: updateTrackRecordInputSchema,
  params: idParamsSchema,
});

export const createTrackActivitySchema = z.object({
  body: createTrackActivityInputSchema,
  params: idParamsSchema,
});
