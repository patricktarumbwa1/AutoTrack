import { Router } from 'express';
import { create } from '../controllers/vehicleController.js';

const router = Router();

router.post('/', create);

export default router;
