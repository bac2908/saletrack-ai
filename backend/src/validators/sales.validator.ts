import { createSaleInputSchema, idParamsSchema, listParamsSchema, updateSaleInputSchema } from '@saletrack/contracts';
import { z } from 'zod';

export const idParamSchema = z.object({ params: idParamsSchema });

export const listSalesSchema = z.object({ query: listParamsSchema });

export const createSaleSchema = z.object({ body: createSaleInputSchema });

export const updateSaleSchema = z.object({
  body: updateSaleInputSchema,
  params: idParamsSchema,
});
