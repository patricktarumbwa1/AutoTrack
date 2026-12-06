import { Router } from 'express';
import { create, update } from '../controllers/vehicleController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

// Vehicles are mechanic-only. Customer read access is the planned GET /api/me/vehicles (PRD §8).
router.use(requireAuth, requireRole('mechanic'));

router.post('/', create);
router.patch('/:vehicleId', update);

export default router;
