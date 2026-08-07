import { Router } from 'express';
import {
  createAgency,
  deleteAgency,
  getAgencies,
  getAgencyById,
  updateAgency,
} from '../controllers/agencies.controller.js';
import { validateRequest } from '../middlewares/validateRequest.js';
import {
  createAgencySchema,
  idParamSchema,
  listAgenciesSchema,
  updateAgencySchema,
} from '../validators/agencies.validator.js';

const router = Router();

router.get('/', validateRequest(listAgenciesSchema), getAgencies);
router.post('/', validateRequest(createAgencySchema), createAgency);
router.get('/:id', validateRequest(idParamSchema), getAgencyById);
router.put('/:id', validateRequest(updateAgencySchema), updateAgency);
router.delete('/:id', validateRequest(idParamSchema), deleteAgency);

export default router;
