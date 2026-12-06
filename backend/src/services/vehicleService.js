import { Customer } from '../models/Customer.js';
import { Vehicle } from '../models/Vehicle.js';

function toVehicleDto(vehicle) {
  return {
    id: vehicle._id.toString(),
    make: vehicle.make,
    model: vehicle.model,
    color: vehicle.color,
    state: vehicle.state,
    licensePlate: vehicle.licensePlate,
    owner: vehicle.owner.toString(),
  };
}

export async function createVehicle(fields) {
  const vehicle = await Vehicle.create(fields);
  await Customer.updateOne({ _id: vehicle.owner }, { $addToSet: { vehicles: vehicle._id } });
  return toVehicleDto(vehicle);
}
