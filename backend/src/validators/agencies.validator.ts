import {
  createAgencyInputSchema,
  csvSearchParamsSchema,
  idParamsSchema,
  listParamsSchema,
  updateAgencyInputSchema,
} from '@saletrack/contracts';
import { z } from 'zod';

export const idParamSchema = z.object({ params: idParamsSchema });

export const listAgenciesSchema = z.object({ query: listParamsSchema });
export const exportAgenciesSchema = z.object({ query: csvSearchParamsSchema });

export const createAgencySchema = z.object({ body: createAgencyInputSchema });

export const updateAgencySchema = z.object({
  body: updateAgencyInputSchema,
  params: idParamsSchema,
});
