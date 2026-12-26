const mongoose = require('mongoose');
const logger = require('../utils/logger');
const { createStarterUsersIfEmpty } = require('./starterUsers');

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

    // Add starter accounts to an empty database, using passwords from the environment
    try {
      const created = await createStarterUsersIfEmpty();
      if (created > 0) logger.info(`Created ${created} starter account(s).`);
    } catch (err) {
      logger.error(`Starter accounts not created: ${err.message}`);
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
