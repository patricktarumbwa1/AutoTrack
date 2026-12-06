import request from 'supertest';
import { createApp } from '../../src/app.js';
import { connectTestDb, clearTestDb, closeTestDb } from '../helpers/testDb.js';
import { createCustomer } from '../helpers/fixtures.js';

const LOGIN_PATH = '/api/auth/customer/login';
const CUSTOMER_PASSWORD = 'customer-password';
const INVALID_CREDENTIALS_BODY = { error: { message: 'Invalid email or password' } };

let app;

beforeAll(async () => {
  await connectTestDb();
  app = createApp();
});
afterEach(clearTestDb);
afterAll(closeTestDb);

describe('POST /api/auth/customer/login', () => {
  it('returns 200 with a token and customer profile for valid credentials', async () => {
    const customer = await createCustomer({ password: CUSTOMER_PASSWORD });

    const res = await request(app)
      .post(LOGIN_PATH)
      .send({ email: customer.email, password: CUSTOMER_PASSWORD });

    expect(res.status).toBe(200);
    expect(typeof res.body.token).toBe('string');
    expect(res.body.customer).toEqual({ id: customer._id.toString(), name: customer.name });
  });

  it('never exposes the password hash', async () => {
    const customer = await createCustomer({ password: CUSTOMER_PASSWORD });

    const res = await request(app)
      .post(LOGIN_PATH)
      .send({ email: customer.email, password: CUSTOMER_PASSWORD });

    expect(res.status).toBe(200);
    const body = JSON.stringify(res.body);
    expect(body).not.toContain('passwordHash');
    expect(body).not.toContain(customer.passwordHash);
  });

  it('returns 401 and no token for a wrong password', async () => {
    const customer = await createCustomer({ password: CUSTOMER_PASSWORD });

    const res = await request(app)
      .post(LOGIN_PATH)
      .send({ email: customer.email, password: 'wrong-password' });

    expect(res.status).toBe(401);
    expect(res.body).toEqual(INVALID_CREDENTIALS_BODY);
  });

  it('returns the same 401 for an unknown email', async () => {
    await createCustomer({ password: CUSTOMER_PASSWORD });

    const res = await request(app)
      .post(LOGIN_PATH)
      .send({ email: 'nobody@autotrack.test', password: CUSTOMER_PASSWORD });

    expect(res.status).toBe(401);
    expect(res.body).toEqual(INVALID_CREDENTIALS_BODY);
  });
});
