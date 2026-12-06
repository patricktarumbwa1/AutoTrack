import { Router } from 'express';
import { create, update } from '../controllers/vehicleController.js';

const router = Router();

router.post('/', create);
router.patch('/:vehicleId', update);

export default router;
