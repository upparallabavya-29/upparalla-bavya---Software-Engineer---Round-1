const mongoose = require('mongoose');
const logger = require('../utils/logger');

const connectDB = async () => {
  try {
    let uri = process.env.MONGO_URI;
    try {
      await mongoose.connect(uri, {
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000,
      });
    } catch (err) {
      if (process.env.NODE_ENV === 'development' && err.message.includes('ECONNREFUSED')) {
        logger.warn('Local MongoDB not found. Starting in-memory MongoDB fallback...');
        const { MongoMemoryServer } = require('mongodb-memory-server');
        const mongoServer = await MongoMemoryServer.create();
        uri = mongoServer.getUri();
        await mongoose.connect(uri, { maxPoolSize: 10 });
      } else {
        throw err;
      }
    }
    const conn = mongoose.connection;

    // Seed database if empty
    const User = require('../models/User');
    const count = await User.countDocuments();
    if (count === 0) {
      logger.info('Database is empty. Seeding default users...');
      await User.create([
        { name: 'Admin User', email: 'admin@taskmanager.com', password: 'Admin123', role: 'Admin', status: 'Active' },
        { name: 'John Doe', email: 'john@example.com', password: 'User1234', role: 'User', status: 'Active' },
        { name: 'Jane Smith', email: 'jane@example.com', password: 'User1234', role: 'User', status: 'Active' },
        { name: 'Inactive User', email: 'inactive@example.com', password: 'User1234', role: 'User', status: 'Inactive' }
      ]);
      logger.info('Database seeded successfully.');
    }

    mongoose.connection.on('error', (err) => {
      logger.error(`MongoDB connection error: ${err.message}`);
    });

    mongoose.connection.on('disconnected', () => {
      logger.warn('MongoDB disconnected. Attempting to reconnect...');
    });

    mongoose.connection.on('reconnected', () => {
      logger.info('MongoDB reconnected');
    });

    logger.info(`MongoDB Connected: ${conn.host}`);
  } catch (error) {
    logger.error(`MongoDB Connection Failed: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
