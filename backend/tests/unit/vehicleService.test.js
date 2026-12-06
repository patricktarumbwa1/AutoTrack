import { jest } from '@jest/globals';
import { Vehicle } from '../../src/models/Vehicle.js';
import { createVehicle } from '../../src/services/vehicleService.js';
import { connectTestDb, clearTestDb, closeTestDb } from '../helpers/testDb.js';
import { createCustomer } from '../helpers/fixtures.js';

beforeAll(connectTestDb);
afterEach(async () => {
  jest.restoreAllMocks();
  await clearTestDb();
});
afterAll(closeTestDb);

async function vehicleFields() {
  const customer = await createCustomer();
  return {
    make: 'Ford',
    model: 'F-150',
    color: 'Black',
    state: 'TX',
    licensePlate: 'RACE1',
    owner: customer._id.toString(),
  };
}

describe('vehicleService.createVehicle', () => {
  it('maps a duplicate-key error from a concurrent insert to a 409 AppError', async () => {
    const fields = await vehicleFields();
    jest
      .spyOn(Vehicle.prototype, 'save')
      .mockRejectedValue(Object.assign(new Error('E11000 duplicate key'), { code: 11000 }));

    await expect(createVehicle(fields)).rejects.toMatchObject({
      name: 'AppError',
      statusCode: 409,
    });
  });

  it('rethrows other save errors unchanged', async () => {
    const fields = await vehicleFields();
    const failure = new Error('connection lost');
    jest.spyOn(Vehicle.prototype, 'save').mockRejectedValue(failure);

    await expect(createVehicle(fields)).rejects.toBe(failure);
  });
});
