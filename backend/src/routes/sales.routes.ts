import { Router } from 'express';
import { createSale, deleteSale, getSaleById, getSales, updateSale } from '../controllers/sales.controller.js';
import { validateRequest } from '../middlewares/validateRequest.js';
import { createSaleSchema, idParamSchema, listSalesSchema, updateSaleSchema } from '../validators/sales.validator.js';

const router = Router();

router.get('/', validateRequest(listSalesSchema), getSales);
router.post('/', validateRequest(createSaleSchema), createSale);
router.get('/:id', validateRequest(idParamSchema), getSaleById);
router.put('/:id', validateRequest(updateSaleSchema), updateSale);
router.delete('/:id', validateRequest(idParamSchema), deleteSale);

export default router;
