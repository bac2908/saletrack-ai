import {
  createAgencyInputSchema,
  idParamsSchema,
  listParamsSchema,
  updateAgencyInputSchema,
} from '@saletrack/contracts';
import { z } from 'zod';

export const idParamSchema = z.object({ params: idParamsSchema });

export const listAgenciesSchema = z.object({ query: listParamsSchema });

export const createAgencySchema = z.object({ body: createAgencyInputSchema });

export const updateAgencySchema = z.object({
  body: updateAgencyInputSchema,
  params: idParamsSchema,
});
