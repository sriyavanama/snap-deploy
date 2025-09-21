import Redis from 'ioredis';
import { config } from './index.js';
import { logger } from '../utils/logger.js';

let redisClient = null;

export const connectRedis = async () => {
  if (redisClient && redisClient.status === 'ready') {
    logger.info('🔴 Using existing Redis connection');
    return redisClient;
  }

  try {
    logger.info('🔴 Connecting to Redis...');
    
    redisClient = new Redis(config.redis.url, {
      keyPrefix: config.redis.keyPrefix,
      retryDelayOnFailover: config.redis.retryDelayOnFailover,
      maxRetriesPerRequest: config.redis.maxRetriesPerRequest,
      lazyConnect: true,
    });

    // Connect to Redis
    await redisClient.connect();

    // Event handlers
    redisClient.on('connect', () => {
      logger.info('🔴 Redis connection established');
    });

    redisClient.on('ready', () => {
      logger.info('✅ Redis ready for commands');
    });

    redisClient.on('error', (error) => {
      logger.error('❌ Redis connection error:', error);
    });

    redisClient.on('close', () => {
      logger.warn('⚠️  Redis connection closed');
    });

    redisClient.on('reconnecting', (delay) => {
      logger.info(`🔴 Redis reconnecting in ${delay}ms...`);
    });

    // Test the connection
    await redisClient.ping();
    logger.info('✅ Redis connected successfully');

    return redisClient;

  } catch (error) {
    logger.error('❌ Redis connection failed:', error);
    
    // For development, we can continue without Redis
    if (config.nodeEnv === 'development') {
      logger.warn('⚠️  Continuing without Redis in development mode');
      return null;
    }
    
    process.exit(1);
  }
};

export const getRedisClient = () => {
  if (!redisClient) {
    logger.warn('⚠️  Redis client not initialized');
    return null;
  }
  return redisClient;
};

export const disconnectRedis = async () => {
  if (redisClient) {
    try {
      await redisClient.disconnect();
      redisClient = null;
      logger.info('✅ Redis disconnected successfully');
    } catch (error) {
      logger.error('❌ Error disconnecting from Redis:', error);
    }
  }
};

// Cache helper functions
export const cacheService = {
  async get(key) {
    try {
      if (!redisClient) return null;
      const value = await redisClient.get(key);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      logger.error('❌ Cache get error:', error);
      return null;
    }
  },

  async set(key, value, ttl = config.redis.ttl) {
    try {
      if (!redisClient) return false;
      const serialized = JSON.stringify(value);
      
      if (ttl) {
        await redisClient.setex(key, ttl, serialized);
      } else {
        await redisClient.set(key, serialized);
      }
      return true;
    } catch (error) {
      logger.error('❌ Cache set error:', error);
      return false;
    }
  },

  async del(key) {
    try {
      if (!redisClient) return false;
      await redisClient.del(key);
      return true;
    } catch (error) {
      logger.error('❌ Cache delete error:', error);
      return false;
    }
  },

  async exists(key) {
    try {
      if (!redisClient) return false;
      const result = await redisClient.exists(key);
      return result === 1;
    } catch (error) {
      logger.error('❌ Cache exists error:', error);
      return false;
    }
  },

  async flush() {
    try {
      if (!redisClient) return false;
      await redisClient.flushall();
      return true;
    } catch (error) {
      logger.error('❌ Cache flush error:', error);
      return false;
    }
  },

  async keys(pattern = '*') {
    try {
      if (!redisClient) return [];
      return await redisClient.keys(pattern);
    } catch (error) {
      logger.error('❌ Cache keys error:', error);
      return [];
    }
  },

  async expire(key, seconds) {
    try {
      if (!redisClient) return false;
      await redisClient.expire(key, seconds);
      return true;
    } catch (error) {
      logger.error('❌ Cache expire error:', error);
      return false;
    }
  },

  async ttl(key) {
    try {
      if (!redisClient) return -1;
      return await redisClient.ttl(key);
    } catch (error) {
      logger.error('❌ Cache TTL error:', error);
      return -1;
    }
  }
};

// Graceful shutdown
process.on('SIGINT', async () => {
  await disconnectRedis();
});

export default { 
  connectRedis, 
  getRedisClient, 
  disconnectRedis, 
  cacheService 
};