import { createVehicle, updateVehicle } from '../services/vehicleService.js';
import { requireStrings } from '../utils/validate.js';

const VEHICLE_FIELDS = ['make', 'model', 'color', 'state', 'licensePlate', 'owner'];

export async function create(req, res) {
  const fields = requireStrings(req.body, VEHICLE_FIELDS);
  const vehicle = await createVehicle(fields);
  res.status(201).json({ vehicle });
}

export async function update(req, res) {
  const fields = {};
  for (const field of VEHICLE_FIELDS) {
    if (req.body?.[field] !== undefined) {
      fields[field] = req.body[field];
    }
  }
  const vehicle = await updateVehicle(req.params.vehicleId, fields);
  res.json({ vehicle });
}
