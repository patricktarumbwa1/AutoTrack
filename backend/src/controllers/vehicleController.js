import { createVehicle } from '../services/vehicleService.js';
import { requireStrings } from '../utils/validate.js';

const VEHICLE_FIELDS = ['make', 'model', 'color', 'state', 'licensePlate', 'owner'];

export async function create(req, res) {
  const fields = requireStrings(req.body, VEHICLE_FIELDS);
  const vehicle = await createVehicle(fields);
  res.status(201).json({ vehicle });
}
