import mongoose from 'mongoose';
import { Customer } from '../models/Customer.js';
import { Vehicle } from '../models/Vehicle.js';
import { AppError } from '../utils/AppError.js';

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

export async function updateVehicle(vehicleId, fields) {
  const vehicle = mongoose.isObjectIdOrHexString(vehicleId)
    ? await Vehicle.findById(vehicleId)
    : null;
  if (!vehicle) {
    throw new AppError('Vehicle not found', 404);
  }

  const previousOwner = vehicle.owner;
  vehicle.set(fields);
  await vehicle.save();

  if (!previousOwner.equals(vehicle.owner)) {
    await Customer.updateOne({ _id: previousOwner }, { $pull: { vehicles: vehicle._id } });
    await Customer.updateOne({ _id: vehicle.owner }, { $addToSet: { vehicles: vehicle._id } });
  }
  return toVehicleDto(vehicle);
}
