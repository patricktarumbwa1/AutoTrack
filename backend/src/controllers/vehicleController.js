import { createVehicle, updateVehicle } from '../services/vehicleService.js';
import { optionalStrings, rejectUnknownKeys, requireStrings } from '../utils/validate.js';

const VEHICLE_FIELDS = ['make', 'model', 'color', 'state', 'licensePlate', 'owner'];

export async function create(req, res) {
  rejectUnknownKeys(req.body, VEHICLE_FIELDS);
  const fields = requireStrings(req.body, VEHICLE_FIELDS);
  const vehicle = await createVehicle(fields);
  res.status(201).json({ vehicle });
}

export async function update(req, res) {
  rejectUnknownKeys(req.body, VEHICLE_FIELDS);
  const fields = optionalStrings(req.body, VEHICLE_FIELDS);
  const vehicle = await updateVehicle(req.params.vehicleId, fields);
  res.json({ vehicle });
}
