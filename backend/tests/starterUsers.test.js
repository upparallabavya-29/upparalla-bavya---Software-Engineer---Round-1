process.env.JWT_SECRET = 'test_secret_key_for_jest_testing_only';
process.env.JWT_EXPIRES_IN = '1d';
process.env.NODE_ENV = 'test';

const request = require('supertest');
const app = require('../app');
const User = require('../models/User');
const { getStarterUsers, createStarterUsersIfEmpty } = require('../config/starterUsers');
const { connectTestDB, disconnectTestDB, clearTestDB } = require('./helpers/testDB');

const ADMIN_PASSWORD = 'only-for-tests-admin-1';
const DEMO_USER_PASSWORD = 'only-for-tests-demo-1';

const login = (email, password) => request(app).post('/api/auth/login').send({ email, password });

beforeAll(connectTestDB);
afterAll(disconnectTestDB);

beforeEach(async () => {
  await clearTestDB();
  delete process.env.ADMIN_EMAIL;
  delete process.env.ADMIN_PASSWORD;
  delete process.env.DEMO_USER_PASSWORD;
});

describe('Starter users', () => {
  it('creates no accounts when no passwords are configured', async () => {
    expect(await createStarterUsersIfEmpty()).toBe(0);
    expect(await User.countDocuments()).toBe(0);
  });

  it('creates an admin who can log in with the configured password only', async () => {
    process.env.ADMIN_EMAIL = 'Owner@Example.com';
    process.env.ADMIN_PASSWORD = ADMIN_PASSWORD;
    expect(await createStarterUsersIfEmpty()).toBe(1);

    const res = await login('owner@example.com', ADMIN_PASSWORD);
    expect(res.statusCode).toBe(200);
    expect(res.body.data.user.role).toBe('Admin');
    expect((await login('owner@example.com', 'Admin123')).statusCode).toBe(401);
  });

  it('creates demo users only when their password is configured', async () => {
    process.env.DEMO_USER_PASSWORD = DEMO_USER_PASSWORD;
    expect(await createStarterUsersIfEmpty()).toBe(3);
    expect(await User.countDocuments({ role: 'Admin' })).toBe(0);
  });

  it('rejects short passwords', () => {
    process.env.ADMIN_PASSWORD = 'Admin123';
    expect(() => getStarterUsers()).toThrow(/at least 12 characters/);
  });

  it('leaves a database that already has users alone', async () => {
    await User.create({ name: 'Existing', email: 'existing@example.com', password: ADMIN_PASSWORD });
    process.env.ADMIN_PASSWORD = ADMIN_PASSWORD;
    expect(await createStarterUsersIfEmpty()).toBe(0);
    expect(await User.countDocuments()).toBe(1);
  });
});
