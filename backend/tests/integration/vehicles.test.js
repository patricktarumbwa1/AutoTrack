import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from '../../src/app.js';
import { connectTestDb, clearTestDb, closeTestDb } from '../helpers/testDb.js';
import { createMechanic, createCustomer, createVehicle, tokenFor } from '../helpers/fixtures.js';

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

describe('PATCH /api/vehicles/:vehicleId', () => {
  const vehiclePath = (id) => `${VEHICLES_PATH}/${id}`;

  it('updates the given fields and returns 200 with the vehicle', async () => {
    const customer = await createCustomer();
    const vehicle = await createVehicle(customer);

    const res = await request(app)
      .patch(vehiclePath(vehicle._id))
      .set(bearer(mechanicToken))
      .send({ color: 'Red', licensePlate: 'new 99' });

    expect(res.status).toBe(200);
    expect(res.body.vehicle).toEqual({
      id: vehicle._id.toString(),
      make: vehicle.make,
      model: vehicle.model,
      color: 'Red',
      state: vehicle.state,
      licensePlate: 'NEW 99',
      owner: customer._id.toString(),
    });

    const stored = await collection('vehicles').findOne({ _id: vehicle._id });
    expect(stored.color).toBe('Red');
    expect(stored.licensePlate).toBe('NEW 99');
  });

  it('relinks the vehicle to a new owner and updates both customers', async () => {
    const oldOwner = await createCustomer();
    const newOwner = await createCustomer();
    const vehicle = await createVehicle(oldOwner);

    const res = await request(app)
      .patch(vehiclePath(vehicle._id))
      .set(bearer(mechanicToken))
      .send({ owner: newOwner._id.toString() });

    expect(res.status).toBe(200);
    expect(res.body.vehicle.owner).toBe(newOwner._id.toString());

    const oldDoc = await collection('customers').findOne({ _id: oldOwner._id });
    const newDoc = await collection('customers').findOne({ _id: newOwner._id });
    expect(idsOf(oldDoc.vehicles)).toEqual([]);
    expect(idsOf(newDoc.vehicles)).toEqual([vehicle._id.toString()]);
  });

  it.each([
    ['an unknown vehicle id', () => new mongoose.Types.ObjectId().toString()],
    ['a malformed vehicle id', () => 'not-an-id'],
  ])('returns 404 for %s', async (_label, makeId) => {
    const res = await request(app)
      .patch(vehiclePath(makeId()))
      .set(bearer(mechanicToken))
      .send({ color: 'Red' });

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: { message: 'Vehicle not found' } });
  });
});

describe('vehicle input validation', () => {
  const vehiclePath = (id) => `${VEHICLES_PATH}/${id}`;

  describe('POST /api/vehicles', () => {
    it.each([
      ['a missing make', { make: undefined }],
      ['an empty color', { color: '  ' }],
      ['a non-string license plate', { licensePlate: 12345 }],
      ['an unknown state code', { state: 'ZZ' }],
      ['a full state name', { state: 'Massachusetts' }],
      ['a malformed owner id', { owner: 'not-an-id' }],
      ['an operator object as owner', { owner: { $ne: null } }],
      ['an unknown field', { vin: '1HGCM82633A004352' }],
      ['a $-prefixed key', { $where: 'true' }],
    ])('returns 400 and stores nothing for %s', async (_label, overrides) => {
      const customer = await createCustomer();

      const res = await request(app)
        .post(VEHICLES_PATH)
        .set(bearer(mechanicToken))
        .send(vehicleInput(customer._id, overrides));

      expect(res.status).toBe(400);
      expect(await collection('vehicles').countDocuments()).toBe(0);
    });

    it('returns 400 when the owner is not an existing customer', async () => {
      const res = await request(app)
        .post(VEHICLES_PATH)
        .set(bearer(mechanicToken))
        .send(vehicleInput(new mongoose.Types.ObjectId()));

      expect(res.status).toBe(400);
      expect(res.body).toEqual({ error: { message: 'Owner must be an existing customer' } });
      expect(await collection('vehicles').countDocuments()).toBe(0);
    });

    it('returns 400 when the owner id belongs to a mechanic, not a customer', async () => {
      const mechanic = await collection('mechanics').findOne({});

      const res = await request(app)
        .post(VEHICLES_PATH)
        .set(bearer(mechanicToken))
        .send(vehicleInput(mechanic._id));

      expect(res.status).toBe(400);
      expect(await collection('vehicles').countDocuments()).toBe(0);
    });
  });

  describe('PATCH /api/vehicles/:vehicleId', () => {
    it.each([
      ['an empty body', {}],
      ['an empty make', { make: '' }],
      ['a non-string color', { color: ['Red'] }],
      ['an unknown state code', { state: 'XX' }],
      ['a malformed owner id', { owner: 'not-an-id' }],
      ['an operator object as owner', { owner: { $ne: null } }],
      ['an owner that is not an existing customer', { owner: '64b000000000000000000000' }],
      ['an unknown field', { mileage: '120000' }],
      ['a $-prefixed key', { $set: { color: 'Red' } }],
    ])('returns 400 and leaves the vehicle unchanged for %s', async (_label, body) => {
      const customer = await createCustomer();
      const vehicle = await createVehicle(customer);

      const res = await request(app)
        .patch(vehiclePath(vehicle._id))
        .set(bearer(mechanicToken))
        .send(body);

      expect(res.status).toBe(400);
      const stored = await collection('vehicles').findOne({ _id: vehicle._id });
      expect(stored).toEqual(vehicle);
    });
  });
});
