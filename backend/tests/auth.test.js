process.env.JWT_SECRET = 'test_secret_key_for_jest_testing_only';
process.env.JWT_EXPIRES_IN = '1d';
process.env.NODE_ENV = 'test';

const request = require('supertest');
const app = require('../app');
const { connectTestDB, disconnectTestDB, clearTestDB } = require('./helpers/testDB');

beforeAll(async () => {
  await connectTestDB();
});

afterEach(async () => {
  await clearTestDB();
});

afterAll(async () => {
  await disconnectTestDB();
});

describe('Auth API', () => {
  const registerData = {
    name: 'Test User',
    email: 'test@example.com',
    password: 'Test1234',
  };

  describe('POST /api/auth/register', () => {
    it('should register a new user successfully', async () => {
      const res = await request(app).post('/api/auth/register').send(registerData);
      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.token).toBeDefined();
      expect(res.body.data.user.email).toBe(registerData.email);
      expect(res.body.data.user.role).toBe('User');
    });

    it('should prevent duplicate email registration', async () => {
      await request(app).post('/api/auth/register').send(registerData);
      const res = await request(app).post('/api/auth/register').send(registerData);
      expect(res.statusCode).toBe(409);
      expect(res.body.success).toBe(false);
    });

    it('should fail with missing required fields', async () => {
      const res = await request(app).post('/api/auth/register').send({ email: 'a@b.com' });
      expect(res.statusCode).toBe(422);
      expect(res.body.success).toBe(false);
    });

    it('should fail with invalid email format', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ name: 'Test', email: 'not-an-email', password: 'Test1234' });
      expect(res.statusCode).toBe(422);
    });

    it('should fail with short password', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ name: 'Test', email: 'test@example.com', password: '123' });
      expect(res.statusCode).toBe(422);
    });

    it('should ignore a requested admin role', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ ...registerData, role: 'Admin' });
      expect(res.statusCode).toBe(201);
      expect(res.body.data.user.role).toBe('User');

      const adminRes = await request(app)
        .get('/api/admin/users')
        .set('Authorization', `Bearer ${res.body.data.token}`);
      expect(adminRes.statusCode).toBe(403);
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      await request(app).post('/api/auth/register').send(registerData);
    });

    it('should login with valid credentials', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: registerData.email,
        password: registerData.password,
      });
      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.token).toBeDefined();
    });

    it('should fail with wrong password', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: registerData.email,
        password: 'wrongpassword',
      });
      expect(res.statusCode).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('should fail with non-existent email', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'notexist@example.com',
        password: 'Test1234',
      });
      expect(res.statusCode).toBe(401);
    });

    it('should block inactive users from logging in', async () => {
      const User = require('../models/User');
      await User.findOneAndUpdate({ email: registerData.email }, { status: 'Inactive' });

      const res = await request(app).post('/api/auth/login').send({
        email: registerData.email,
        password: registerData.password,
      });
      expect(res.statusCode).toBe(403);
    });
  });
});

describe('Auth Middleware', () => {
  it('should reject requests with invalid token', async () => {
    const res = await request(app)
      .get('/api/tasks')
      .set('Authorization', 'Bearer invalidtoken123');
    expect(res.statusCode).toBe(401);
  });

  it('should reject requests with no token', async () => {
    const res = await request(app).get('/api/tasks');
    expect(res.statusCode).toBe(401);
  });

  it('should reject expired tokens', async () => {
    const jwt = require('jsonwebtoken');
    const expiredToken = jwt.sign({ id: 'someid' }, process.env.JWT_SECRET, { expiresIn: '-1s' });
    const res = await request(app)
      .get('/api/tasks')
      .set('Authorization', `Bearer ${expiredToken}`);
    expect(res.statusCode).toBe(401);
    expect(res.body.message).toMatch(/expired/i);
  });

  it('should block deleted user access', async () => {
    const User = require('../models/User');
    const registerRes = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Del User', email: 'del@test.com', password: 'Test1234' });
    const { token, user } = registerRes.body.data;
    await User.findByIdAndDelete(user.id);
    const res = await request(app).get('/api/tasks').set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toBe(401);
  });
});
