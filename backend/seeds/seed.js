const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: '../.env' });

const User = require('../models/User');
const Task = require('../models/Task');
const { ActivityLog, ACTIVITY_ACTIONS } = require('../models/ActivityLog');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/task_manager_rbac';

const seedData = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    // Clean up
    await Promise.all([
      User.deleteMany({}),
      Task.deleteMany({}),
      ActivityLog.deleteMany({}),
    ]);
    console.log('Cleared existing data');

    // Create Admin user
    const adminUser = await User.create({
      name: 'Admin User',
      email: 'admin@taskmanager.com',
      password: 'Admin123',
      role: 'Admin',
      status: 'Active',
    });

    // Create regular users
    const user1 = await User.create({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'User1234',
      role: 'User',
      status: 'Active',
    });

    const user2 = await User.create({
      name: 'Jane Smith',
      email: 'jane@example.com',
      password: 'User1234',
      role: 'User',
      status: 'Active',
    });

    const inactiveUser = await User.create({
      name: 'Inactive User',
      email: 'inactive@example.com',
      password: 'User1234',
      role: 'User',
      status: 'Inactive',
    });

    console.log('Users created');

    // Create tasks
    const tasks = await Task.insertMany([
      {
        title: 'Setup project infrastructure',
        description: 'Initialize the project with all required configurations',
        status: 'Completed',
        priority: 'High',
        createdBy: adminUser._id,
      },
      {
        title: 'Design database schema',
        description: 'Create MongoDB schemas for all models',
        status: 'Completed',
        priority: 'High',
        createdBy: adminUser._id,
      },
      {
        title: 'Implement authentication',
        description: 'JWT-based auth with RBAC support',
        status: 'InProgress',
        priority: 'High',
        createdBy: user1._id,
      },
      {
        title: 'Build admin dashboard',
        description: 'React-based admin interface with analytics',
        status: 'InProgress',
        priority: 'Medium',
        createdBy: user1._id,
      },
      {
        title: 'Write unit tests',
        description: 'Comprehensive test coverage for all APIs',
        status: 'Pending',
        priority: 'Medium',
        createdBy: user1._id,
      },
      {
        title: 'Create API documentation',
        description: 'Swagger/Postman collection for all endpoints',
        status: 'Pending',
        priority: 'Low',
        createdBy: user2._id,
      },
      {
        title: 'Setup CI/CD pipeline',
        description: 'GitHub Actions for automated testing and deployment',
        status: 'Pending',
        priority: 'Medium',
        createdBy: user2._id,
      },
      {
        title: 'Performance optimization',
        description: 'Add caching and query optimization',
        status: 'Pending',
        priority: 'Low',
        createdBy: user2._id,
      },
    ]);

    console.log('Tasks created');

    // Create activity logs
    await ActivityLog.insertMany([
      {
        userId: adminUser._id,
        action: ACTIVITY_ACTIONS.REGISTER,
        details: 'Admin user registered',
        timestamp: new Date(),
      },
      {
        userId: user1._id,
        action: ACTIVITY_ACTIONS.LOGIN,
        details: 'John Doe logged in',
        timestamp: new Date(),
      },
      {
        userId: user1._id,
        action: ACTIVITY_ACTIONS.TASK_CREATED,
        taskId: tasks[2]._id,
        details: 'Task "Implement authentication" created',
        timestamp: new Date(),
      },
      {
        userId: user2._id,
        action: ACTIVITY_ACTIONS.LOGIN,
        details: 'Jane Smith logged in',
        timestamp: new Date(),
      },
    ]);

    console.log('Activity logs created');

    console.log('\n=== SEED COMPLETED ===');
    console.log('Admin: admin@taskmanager.com / Admin123');
    console.log('User1: john@example.com / User1234');
    console.log('User2: jane@example.com / User1234');
    console.log('Inactive: inactive@example.com / User1234 (cannot login)');
    console.log('======================\n');

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);
    await mongoose.disconnect();
    process.exit(1);
  }
};

seedData();
