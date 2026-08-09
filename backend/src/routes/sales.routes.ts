import { Router } from 'express';
import {
  createSale,
  deleteSale,
  exportSales,
  getSaleById,
  getSales,
  updateSale,
} from '../controllers/sales.controller.js';
import { requireRole } from '../middlewares/auth.js';
import { validateRequest } from '../middlewares/validateRequest.js';
import {
  createSaleSchema,
  exportSalesSchema,
  idParamSchema,
  listSalesSchema,
  updateSaleSchema,
} from '../validators/sales.validator.js';

const router = Router();

router.get('/', validateRequest(listSalesSchema), getSales);
router.get('/export', validateRequest(exportSalesSchema), exportSales);
router.post('/', requireRole('ADMIN'), validateRequest(createSaleSchema), createSale);
router.get('/:id', validateRequest(idParamSchema), getSaleById);
router.put('/:id', requireRole('ADMIN'), validateRequest(updateSaleSchema), updateSale);
router.delete('/:id', requireRole('ADMIN'), validateRequest(idParamSchema), deleteSale);

export default router;
