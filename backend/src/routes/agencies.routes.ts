import { Router } from 'express';
import {
  createAgency,
  deleteAgency,
  exportAgencies,
  getAgencies,
  getAgencyById,
  updateAgency,
} from '../controllers/agencies.controller.js';
import { requireRole } from '../middlewares/auth.js';
import { validateRequest } from '../middlewares/validateRequest.js';
import {
  createAgencySchema,
  exportAgenciesSchema,
  idParamSchema,
  listAgenciesSchema,
  updateAgencySchema,
} from '../validators/agencies.validator.js';

const router = Router();

router.get('/', validateRequest(listAgenciesSchema), getAgencies);
router.get('/export', validateRequest(exportAgenciesSchema), exportAgencies);
router.post('/', requireRole('ADMIN', 'MANAGER'), validateRequest(createAgencySchema), createAgency);
router.get('/:id', validateRequest(idParamSchema), getAgencyById);
router.put('/:id', requireRole('ADMIN', 'MANAGER'), validateRequest(updateAgencySchema), updateAgency);
router.delete('/:id', requireRole('ADMIN', 'MANAGER'), validateRequest(idParamSchema), deleteAgency);

export default router;
