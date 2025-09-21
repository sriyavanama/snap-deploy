import mongoose from 'mongoose';
import { config } from './index.js';
import { logger } from '../utils/logger.js';

let isConnected = false;

export const connectDatabase = async () => {
  if (isConnected) {
    logger.info('📊 Using existing database connection');
    return;
  }

  try {
    const options = {
      ...config.database.options,
      dbName: config.database.name,
    };

    logger.info('📊 Connecting to MongoDB...');
    
    const connection = await mongoose.connect(config.database.url, options);
    
    isConnected = true;
    logger.info(`✅ MongoDB connected successfully to: ${connection.connection.host}:${connection.connection.port}/${connection.connection.name}`);

    // Connection event handlers
    mongoose.connection.on('connected', () => {
      logger.info('📊 MongoDB connection established');
    });

    mongoose.connection.on('error', (err) => {
      logger.error('❌ MongoDB connection error:', err);
    });

    mongoose.connection.on('disconnected', () => {
      logger.warn('⚠️  MongoDB disconnected');
      isConnected = false;
    });

    // Graceful shutdown
    process.on('SIGINT', async () => {
      try {
        await mongoose.connection.close();
        logger.info('✅ MongoDB connection closed through app termination');
        process.exit(0);
      } catch (error) {
        logger.error('❌ Error closing MongoDB connection:', error);
        process.exit(1);
      }
    });

  } catch (error) {
    logger.error('❌ MongoDB connection failed:', error);
    process.exit(1);
  }
};

export const disconnectDatabase = async () => {
  try {
    await mongoose.connection.close();
    isConnected = false;
    logger.info('✅ MongoDB disconnected successfully');
  } catch (error) {
    logger.error('❌ Error disconnecting from MongoDB:', error);
    throw error;
  }
};

export const getConnectionState = () => {
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting'
  };
  return states[mongoose.connection.readyState];
};

export default { connectDatabase, disconnectDatabase, getConnectionState };