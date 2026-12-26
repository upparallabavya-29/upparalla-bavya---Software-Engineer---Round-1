process.env.JWT_SECRET = 'test_secret_key_for_jest_testing_only';
process.env.JWT_EXPIRES_IN = '1d';
process.env.NODE_ENV = 'test';

const request = require('supertest');
const app = require('../app');
const User = require('../models/User');
const { generateToken } = require('../utils/jwt');
const { connectTestDB, disconnectTestDB, clearTestDB } = require('./helpers/testDB');

let userToken, adminToken, userId, adminId;

beforeAll(async () => {
  await connectTestDB();
});

beforeEach(async () => {
  await clearTestDB();

  // Sign-up only creates normal users, so add the admin directly
  const admin = await User.create({
    name: 'Admin',
    email: 'admin@test.com',
    password: 'Admin1234',
    role: 'Admin',
  });
  adminToken = generateToken({ id: admin._id, role: admin.role });
  adminId = admin._id.toString();

  const userRes = await request(app).post('/api/auth/register').send({
    name: 'User',
    email: 'user@test.com',
    password: 'User1234',
  });
  userToken = userRes.body.data.token;
  userId = userRes.body.data.user.id;
});

afterAll(async () => {
  await disconnectTestDB();
});

describe('Task API', () => {
  describe('POST /api/tasks', () => {
    it('should create a task for authenticated user', async () => {
      const res = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ title: 'My Task', description: 'Some desc', priority: 'High' });
      expect(res.statusCode).toBe(201);
      expect(res.body.data.task.title).toBe('My Task');
      expect(res.body.data.task.createdBy).toBeDefined();
    });

    it('should fail without auth', async () => {
      const res = await request(app).post('/api/tasks').send({ title: 'Task' });
      expect(res.statusCode).toBe(401);
    });

    it('should validate title length', async () => {
      const res = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ title: 'AB' });
      expect(res.statusCode).toBe(422);
    });

    it('should reject invalid status', async () => {
      const res = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ title: 'Valid Title', status: 'Invalid' });
      expect(res.statusCode).toBe(422);
    });
  });

  describe('GET /api/tasks', () => {
    beforeEach(async () => {
      await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ title: 'User Task', priority: 'Low' });

      await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ title: 'Admin Task', priority: 'High' });
    });

    it('should return only own tasks for regular user', async () => {
      const res = await request(app)
        .get('/api/tasks')
        .set('Authorization', `Bearer ${userToken}`);
      expect(res.statusCode).toBe(200);
      expect(res.body.data.every((t) => t.createdBy._id === userId || t.createdBy === userId)).toBe(true);
    });

    it('should return all tasks for admin', async () => {
      const res = await request(app)
        .get('/api/tasks')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(res.statusCode).toBe(200);
      expect(res.body.data.length).toBeGreaterThanOrEqual(2);
    });
  });

  describe('PATCH /api/tasks/:id', () => {
    let taskId, otherUserToken;

    beforeEach(async () => {
      const taskRes = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ title: 'Update This Task', priority: 'Medium' });
      taskId = taskRes.body.data.task._id;

      const other = await request(app).post('/api/auth/register').send({
        name: 'Other',
        email: 'other@test.com',
        password: 'Other1234',
      });
      otherUserToken = other.body.data.token;
    });

    it('should update own task', async () => {
      const res = await request(app)
        .patch(`/api/tasks/${taskId}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ title: 'Updated Title', status: 'InProgress' });
      expect(res.statusCode).toBe(200);
      expect(res.body.data.task.status).toBe('InProgress');
    });

    it('should reject updating another user task', async () => {
      const res = await request(app)
        .patch(`/api/tasks/${taskId}`)
        .set('Authorization', `Bearer ${otherUserToken}`)
        .send({ title: 'Hack' });
      expect(res.statusCode).toBe(403);
    });

    it('admin can update any task', async () => {
      const res = await request(app)
        .patch(`/api/tasks/${taskId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ status: 'Completed' });
      expect(res.statusCode).toBe(200);
    });
  });

  describe('DELETE /api/tasks/:id', () => {
    let taskId, otherUserToken;

    beforeEach(async () => {
      const taskRes = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ title: 'Delete This Task' });
      taskId = taskRes.body.data.task._id;

      const other = await request(app).post('/api/auth/register').send({
        name: 'Other2',
        email: 'other2@test.com',
        password: 'Other1234',
      });
      otherUserToken = other.body.data.token;
    });

    it('should delete own task', async () => {
      const res = await request(app)
        .delete(`/api/tasks/${taskId}`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(res.statusCode).toBe(200);
    });

    it('should reject deleting another user task', async () => {
      const res = await request(app)
        .delete(`/api/tasks/${taskId}`)
        .set('Authorization', `Bearer ${otherUserToken}`);
      expect(res.statusCode).toBe(403);
    });
  });
});

describe('Admin API', () => {
  it('should block regular user from accessing admin routes', async () => {
    const res = await request(app)
      .get('/api/admin/users')
      .set('Authorization', `Bearer ${userToken}`);
    expect(res.statusCode).toBe(403);
  });

  it('should allow admin to get all users', async () => {
    const res = await request(app)
      .get('/api/admin/users')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.data).toBeDefined();
  });

  it('should allow admin to delete user', async () => {
    const res = await request(app)
      .delete(`/api/admin/users/${userId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(200);
  });

  it('should prevent admin from deleting themselves', async () => {
    const res = await request(app)
      .delete(`/api/admin/users/${adminId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(400);
  });

  it('should update user status to Inactive', async () => {
    const res = await request(app)
      .patch(`/api/admin/users/${userId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'Inactive' });
    expect(res.statusCode).toBe(200);
    expect(res.body.data.user.status).toBe('Inactive');
  });

  it('should return analytics data', async () => {
    const res = await request(app)
      .get('/api/admin/analytics')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.data.analytics.users).toBeDefined();
    expect(res.body.data.analytics.tasks).toBeDefined();
  });

  it('should reject invalid status value', async () => {
    const res = await request(app)
      .patch(`/api/admin/users/${userId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'Unknown' });
    expect(res.statusCode).toBe(400);
  });
});

describe('Activity Logging', () => {
  it('should create login activity log', async () => {
    await request(app).post('/api/auth/login').send({
      email: 'user@test.com',
      password: 'User1234',
    });

    const ActivityLog = require('../models/ActivityLog').ActivityLog;
    const log = await ActivityLog.findOne({ action: 'LOGIN' });
    expect(log).toBeTruthy();
  });

  it('should create task created log', async () => {
    await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ title: 'Logged Task' });

    const ActivityLog = require('../models/ActivityLog').ActivityLog;
    const log = await ActivityLog.findOne({ action: 'TASK_CREATED' });
    expect(log).toBeTruthy();
  });
});
