import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import { signAccessToken } from '../../src/utils/jwt.js';

// Low cost factor keeps tests fast; production cost is set in the service.
const TEST_BCRYPT_ROUNDS = 4;

export const mechanicCredentials = {
  email: 'alex.rivera@autotrack.test',
  password: 'correct-horse-battery',
};

// Inserts directly into the collection so fixtures don't depend on the model under test.
export async function createMechanic(overrides = {}) {
  const { password = mechanicCredentials.password, ...fields } = overrides;
  const doc = {
    name: 'Alex Rivera',
    position: 'Lead Technician',
    email: mechanicCredentials.email,
    passwordHash: await bcrypt.hash(password, TEST_BCRYPT_ROUNDS),
    role: 'mechanic',
    assignedRepairs: [],
    ...fields,
  };
  const { insertedId } = await mongoose.connection.collection('mechanics').insertOne(doc);
  return { ...doc, _id: insertedId };
}

// Signs a token the way the login endpoints do, without going through a login.
export function tokenFor(role, id) {
  return signAccessToken({ sub: id.toString(), role });
}

let customerCount = 0;

export async function createCustomer(overrides = {}) {
  customerCount += 1;
  const { password = 'customer-password', ...fields } = overrides;
  const doc = {
    name: `Customer ${customerCount}`,
    email: `customer${customerCount}@autotrack.test`,
    passwordHash: await bcrypt.hash(password, TEST_BCRYPT_ROUNDS),
    role: 'customer',
    vehicles: [],
    repairs: [],
    ...fields,
  };
  const { insertedId } = await mongoose.connection.collection('customers').insertOne(doc);
  return { ...doc, _id: insertedId };
}

// Inserts a vehicle and links it to its owner, as the API does.
export async function createVehicle(owner, overrides = {}) {
  const doc = {
    make: 'Toyota',
    model: 'Corolla',
    color: 'White',
    state: 'NY',
    licensePlate: 'KLM4455',
    owner: owner._id,
    ...overrides,
  };
  const { insertedId } = await mongoose.connection.collection('vehicles').insertOne(doc);
  await mongoose.connection
    .collection('customers')
    .updateOne({ _id: owner._id }, { $push: { vehicles: insertedId } });
  return { ...doc, _id: insertedId };
}
