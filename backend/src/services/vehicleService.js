import mongoose from 'mongoose';
import { Customer } from '../models/Customer.js';
import { Vehicle } from '../models/Vehicle.js';
import { AppError } from '../utils/AppError.js';
import { US_STATE_CODES } from '../utils/usStates.js';

const DUPLICATE_VEHICLE = 'A vehicle with this state and license plate already exists';
const DUPLICATE_KEY_CODE = 11000;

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

// Checks the fields that need more than a non-empty string. Only fields present are checked.
async function assertValidFields({ state, owner }) {
  if (state !== undefined && !US_STATE_CODES.has(state.trim().toUpperCase())) {
    throw new AppError('state must be a two-letter US state code', 400);
  }
  if (owner !== undefined) {
    const isCustomer =
      mongoose.isObjectIdOrHexString(owner) && (await Customer.exists({ _id: owner }));
    if (!isCustomer) {
      throw new AppError('Owner must be an existing customer', 400);
    }
  }
}

// Saves the vehicle if no other vehicle has its (already normalized) state and plate.
async function saveUnique(vehicle) {
  const existing = await Vehicle.findOne({
    state: vehicle.state,
    licensePlate: vehicle.licensePlate,
  }).select('_id');
  if (existing && !existing._id.equals(vehicle._id)) {
    throw new AppError(DUPLICATE_VEHICLE, 409);
  }

  try {
    await vehicle.save();
  } catch (err) {
    // A concurrent request can still win the race; the unique index catches it.
    if (err.code === DUPLICATE_KEY_CODE) {
      throw new AppError(DUPLICATE_VEHICLE, 409);
    }
    throw err;
  }
}

export async function createVehicle(fields) {
  await assertValidFields(fields);
  const vehicle = new Vehicle(fields);
  await saveUnique(vehicle);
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
  await assertValidFields(fields);

  const previousOwner = vehicle.owner;
  vehicle.set(fields);
  await saveUnique(vehicle);

  if (!previousOwner.equals(vehicle.owner)) {
    await Customer.updateOne({ _id: previousOwner }, { $pull: { vehicles: vehicle._id } });
    await Customer.updateOne({ _id: vehicle.owner }, { $addToSet: { vehicles: vehicle._id } });
  }
  return toVehicleDto(vehicle);
}
