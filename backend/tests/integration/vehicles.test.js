import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from '../../src/app.js';
import { connectTestDb, clearTestDb, closeTestDb } from '../helpers/testDb.js';
import { createMechanic, createCustomer, tokenFor } from '../helpers/fixtures.js';

const VEHICLES_PATH = '/api/vehicles';

let app;
let mechanicToken;

const bearer = (token) => ({ Authorization: `Bearer ${token}` });
const collection = (name) => mongoose.connection.collection(name);
const idsOf = (list) => list.map(String);

function vehicleInput(ownerId, overrides = {}) {
  return {
    make: 'Honda',
    model: 'Civic',
    color: 'Silver',
    state: 'MA',
    licensePlate: '7XYZ123',
    owner: ownerId.toString(),
    ...overrides,
  };
}

beforeAll(async () => {
  await connectTestDb();
  app = createApp();
});
beforeEach(async () => {
  const mechanic = await createMechanic();
  mechanicToken = tokenFor('mechanic', mechanic._id);
});
afterEach(clearTestDb);
afterAll(closeTestDb);

describe('POST /api/vehicles', () => {
  it('creates a vehicle linked to its owner and returns 201', async () => {
    const customer = await createCustomer();

    const res = await request(app)
      .post(VEHICLES_PATH)
      .set(bearer(mechanicToken))
      .send(vehicleInput(customer._id));

    expect(res.status).toBe(201);
    expect(res.body.vehicle).toEqual({
      id: expect.any(String),
      make: 'Honda',
      model: 'Civic',
      color: 'Silver',
      state: 'MA',
      licensePlate: '7XYZ123',
      owner: customer._id.toString(),
    });

    const stored = await collection('vehicles').findOne({});
    expect(stored._id.toString()).toBe(res.body.vehicle.id);
    expect(stored.owner.toString()).toBe(customer._id.toString());

    const owner = await collection('customers').findOne({ _id: customer._id });
    expect(idsOf(owner.vehicles)).toEqual([res.body.vehicle.id]);
  });

  it('stores the state code and plate trimmed and uppercased', async () => {
    const customer = await createCustomer();

    const res = await request(app)
      .post(VEHICLES_PATH)
      .set(bearer(mechanicToken))
      .send(vehicleInput(customer._id, { state: ' ma ', licensePlate: ' 7xyz123 ' }));

    expect(res.status).toBe(201);
    expect(res.body.vehicle.state).toBe('MA');
    expect(res.body.vehicle.licensePlate).toBe('7XYZ123');
  });
});
