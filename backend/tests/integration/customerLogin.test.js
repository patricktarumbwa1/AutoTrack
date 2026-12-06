import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from '../../src/app.js';
import { connectTestDb, clearTestDb, closeTestDb } from '../helpers/testDb.js';
import { createCustomer, createMechanic, mechanicCredentials } from '../helpers/fixtures.js';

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

  it.each([
    ['missing email', { password: 'whatever' }],
    ['missing password', { email: 'customer@autotrack.test' }],
    ['empty body', {}],
    ['non-string password', { email: 'customer@autotrack.test', password: 12345 }],
  ])('returns 400 for %s', async (_label, body) => {
    const res = await request(app).post(LOGIN_PATH).send(body);

    expect(res.status).toBe(400);
    expect(res.body.token).toBeUndefined();
  });

  it('rejects a MongoDB operator in the email field with 400', async () => {
    await createCustomer({ password: CUSTOMER_PASSWORD });

    const res = await request(app)
      .post(LOGIN_PATH)
      .send({ email: { $ne: null }, password: CUSTOMER_PASSWORD });

    expect(res.status).toBe(400);
    expect(res.body.token).toBeUndefined();
  });
});

describe('customer and mechanic logins stay separate', () => {
  it('rejects mechanic credentials on the customer login with 401', async () => {
    await createMechanic();

    const res = await request(app).post(LOGIN_PATH).send(mechanicCredentials);

    expect(res.status).toBe(401);
    expect(res.body).toEqual(INVALID_CREDENTIALS_BODY);
  });

  it('rejects customer credentials on the mechanic login with 401', async () => {
    const customer = await createCustomer({ password: CUSTOMER_PASSWORD });

    const res = await request(app)
      .post('/api/auth/mechanic/login')
      .send({ email: customer.email, password: CUSTOMER_PASSWORD });

    expect(res.status).toBe(401);
    expect(res.body).toEqual(INVALID_CREDENTIALS_BODY);
  });

  it('gives a customer session no access to mechanic-only endpoints', async () => {
    const customer = await createCustomer({ password: CUSTOMER_PASSWORD });
    const login = await request(app)
      .post(LOGIN_PATH)
      .send({ email: customer.email, password: CUSTOMER_PASSWORD });

    const res = await request(app)
      .post('/api/vehicles')
      .set('Authorization', `Bearer ${login.body.token}`)
      .send({
        make: 'Honda',
        model: 'Civic',
        color: 'Silver',
        state: 'MA',
        licensePlate: '7XYZ123',
        owner: customer._id.toString(),
      });

    expect(res.status).toBe(403);
  });
});

describe('customer self-registration', () => {
  const signup = {
    name: 'Self Signup',
    email: 'self.signup@autotrack.test',
    password: 'my-own-password',
  };

  it.each([['/api/auth/customer/register'], ['/api/customers']])(
    'an anonymous POST to %s is rejected and creates no customer',
    async (path) => {
      const res = await request(app).post(path).send(signup);

      expect(res.status).toBeGreaterThanOrEqual(400);
      expect(res.status).toBeLessThan(500);
      const created = await mongoose.connection
        .collection('customers')
        .countDocuments({ email: signup.email });
      expect(created).toBe(0);
    },
  );
});
