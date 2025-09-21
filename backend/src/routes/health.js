import express from 'express';
import { getConnectionState } from '../config/database.js';
import { getRedisClient } from '../config/redis.js';
import { logger } from '../utils/logger.js';
import { config } from '../config/index.js';

const router = express.Router();

// Basic health check
router.get('/', async (req, res) => {
  try {
    const health = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: config.nodeEnv,
      version: process.env.npm_package_version || '1.0.0',
      nodeVersion: process.version,
      memory: process.memoryUsage(),
      pid: process.pid
    };

    res.status(200).json(health);
  } catch (error) {
    logger.error('❌ Health check failed:', error);
    res.status(503).json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      error: error.message
    });
  }
});

// Detailed health check with dependencies
router.get('/detailed', async (req, res) => {
  try {
    const checks = [];
    let overallStatus = 'healthy';

    // Database health check
    try {
      const dbState = getConnectionState();
      checks.push({
        name: 'database',
        status: dbState === 'connected' ? 'healthy' : 'unhealthy',
        details: { connectionState: dbState },
        responseTime: 0 // Could measure actual DB query time
      });
      
      if (dbState !== 'connected') {
        overallStatus = 'unhealthy';
      }
    } catch (error) {
      checks.push({
        name: 'database',
        status: 'unhealthy',
        error: error.message
      });
      overallStatus = 'unhealthy';
    }

    // Redis health check
    try {
      const redisClient = getRedisClient();
      if (redisClient) {
        const start = Date.now();
        await redisClient.ping();
        const responseTime = Date.now() - start;
        
        checks.push({
          name: 'redis',
          status: 'healthy',
          responseTime,
          details: { connected: true }
        });
      } else {
        checks.push({
          name: 'redis',
          status: 'unhealthy',
          details: { connected: false, message: 'Redis client not available' }
        });
        // Don't mark overall as unhealthy for Redis in development
        if (config.nodeEnv === 'production') {
          overallStatus = 'unhealthy';
        }
      }
    } catch (error) {
      checks.push({
        name: 'redis',
        status: 'unhealthy',
        error: error.message
      });
      if (config.nodeEnv === 'production') {
        overallStatus = 'unhealthy';
      }
    }

    // Memory health check
    const memoryUsage = process.memoryUsage();
    const memoryThreshold = 1024 * 1024 * 1024; // 1GB threshold
    checks.push({
      name: 'memory',
      status: memoryUsage.heapUsed < memoryThreshold ? 'healthy' : 'warning',
      details: {
        heapUsed: `${Math.round(memoryUsage.heapUsed / 1024 / 1024)}MB`,
        heapTotal: `${Math.round(memoryUsage.heapTotal / 1024 / 1024)}MB`,
        external: `${Math.round(memoryUsage.external / 1024 / 1024)}MB`,
        rss: `${Math.round(memoryUsage.rss / 1024 / 1024)}MB`
      }
    });

    // Disk space check (simplified)
    try {
      const fs = await import('fs/promises');
      const stats = await fs.stat('.');
      checks.push({
        name: 'disk',
        status: 'healthy',
        details: { available: true }
      });
    } catch (error) {
      checks.push({
        name: 'disk',
        status: 'warning',
        error: error.message
      });
    }

    // External services check (mock for now)
    const externalServices = ['aws', 'azure', 'gcp'];
    for (const service of externalServices) {
      if (config.cloud[service]?.enabled) {
        checks.push({
          name: `external_${service}`,
          status: 'healthy',
          details: { configured: true, enabled: true }
        });
      } else {
        checks.push({
          name: `external_${service}`,
          status: 'disabled',
          details: { configured: false, enabled: false }
        });
      }
    }

    const response = {
      status: overallStatus,
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: config.nodeEnv,
      version: process.env.npm_package_version || '1.0.0',
      checks,
      summary: {
        total: checks.length,
        healthy: checks.filter(c => c.status === 'healthy').length,
        unhealthy: checks.filter(c => c.status === 'unhealthy').length,
        warning: checks.filter(c => c.status === 'warning').length,
        disabled: checks.filter(c => c.status === 'disabled').length
      }
    };

    const statusCode = overallStatus === 'healthy' ? 200 : 503;
    res.status(statusCode).json(response);

  } catch (error) {
    logger.error('❌ Detailed health check failed:', error);
    res.status(503).json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      error: error.message,
      checks: []
    });
  }
});

// Liveness probe (for Kubernetes)
router.get('/live', (req, res) => {
  res.status(200).json({
    status: 'alive',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Readiness probe (for Kubernetes)
router.get('/ready', async (req, res) => {
  try {
    // Check critical dependencies
    const dbState = getConnectionState();
    const isReady = dbState === 'connected';

    if (isReady) {
      res.status(200).json({
        status: 'ready',
        timestamp: new Date().toISOString(),
        details: { database: 'connected' }
      });
    } else {
      res.status(503).json({
        status: 'not_ready',
        timestamp: new Date().toISOString(),
        details: { database: dbState }
      });
    }
  } catch (error) {
    logger.error('❌ Readiness check failed:', error);
    res.status(503).json({
      status: 'not_ready',
      timestamp: new Date().toISOString(),
      error: error.message
    });
  }
});

// Startup probe (for Kubernetes)
router.get('/startup', async (req, res) => {
  try {
    // Check if application has finished starting up
    const dbState = getConnectionState();
    const isStarted = dbState === 'connected' && process.uptime() > 10; // Assume 10 seconds minimum startup time

    if (isStarted) {
      res.status(200).json({
        status: 'started',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        details: { database: 'connected', startup_complete: true }
      });
    } else {
      res.status(503).json({
        status: 'starting',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        details: { 
          database: dbState,
          startup_complete: false,
          message: 'Application is still starting up'
        }
      });
    }
  } catch (error) {
    logger.error('❌ Startup check failed:', error);
    res.status(503).json({
      status: 'startup_failed',
      timestamp: new Date().toISOString(),
      error: error.message
    });
  }
});

// System information endpoint
router.get('/info', (req, res) => {
  try {
    const info = {
      application: {
        name: 'snapdeploy-backend',
        version: process.env.npm_package_version || '1.0.0',
        environment: config.nodeEnv,
        port: config.port,
        uptime: process.uptime(),
        started: new Date(Date.now() - process.uptime() * 1000).toISOString()
      },
      system: {
        platform: process.platform,
        arch: process.arch,
        nodeVersion: process.version,
        pid: process.pid,
        cwd: process.cwd(),
        cpus: require('os').cpus().length,
        totalMemory: `${Math.round(require('os').totalmem() / 1024 / 1024 / 1024)}GB`,
        freeMemory: `${Math.round(require('os').freemem() / 1024 / 1024 / 1024)}GB`
      },
      memory: {
        heapUsed: `${Math.round(process.memoryUsage().heapUsed / 1024 / 1024)}MB`,
        heapTotal: `${Math.round(process.memoryUsage().heapTotal / 1024 / 1024)}MB`,
        external: `${Math.round(process.memoryUsage().external / 1024 / 1024)}MB`,
        rss: `${Math.round(process.memoryUsage().rss / 1024 / 1024)}MB`
      },
      features: config.features,
      timestamp: new Date().toISOString()
    };

    res.status(200).json(info);
  } catch (error) {
    logger.error('❌ System info failed:', error);
    res.status(500).json({
      error: 'Failed to retrieve system information',
      timestamp: new Date().toISOString()
    });
  }
});

export default router;