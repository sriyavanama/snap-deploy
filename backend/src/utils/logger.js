import winston from 'winston';
import { config } from '../config/index.js';

const { combine, timestamp, errors, printf, colorize, json } = winston.format;

// Custom log format
const customFormat = printf(({ level, message, timestamp, stack, ...meta }) => {
  let logMessage = `${timestamp} [${level}]: ${message}`;
  
  if (stack) {
    logMessage += `\n${stack}`;
  }
  
  if (Object.keys(meta).length > 0) {
    logMessage += `\n${JSON.stringify(meta, null, 2)}`;
  }
  
  return logMessage;
});

// Create transports array
const transports = [];

// Console transport
if (config.logging.enableConsole) {
  transports.push(
    new winston.transports.Console({
      format: combine(
        colorize(),
        timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
        errors({ stack: true }),
        customFormat
      ),
    })
  );
}

// File transport
if (config.logging.enableFile) {
  transports.push(
    new winston.transports.File({
      filename: config.logging.filename,
      format: combine(
        timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
        errors({ stack: true }),
        json()
      ),
    })
  );

  // Error-only file
  transports.push(
    new winston.transports.File({
      filename: config.logging.filename.replace('.log', '.error.log'),
      level: 'error',
      format: combine(
        timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
        errors({ stack: true }),
        json()
      ),
    })
  );
}

// Create logger instance
export const logger = winston.createLogger({
  level: config.logging.level,
  format: combine(
    timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    errors({ stack: true }),
    json()
  ),
  defaultMeta: {
    service: 'snapdeploy-backend',
    environment: config.nodeEnv,
  },
  transports,
  exceptionHandlers: [
    new winston.transports.Console({
      format: combine(
        colorize(),
        timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
        customFormat
      )
    })
  ],
  rejectionHandlers: [
    new winston.transports.Console({
      format: combine(
        colorize(),
        timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
        customFormat
      )
    })
  ]
});

// Add request logger middleware
export const createRequestLogger = () => {
  return (req, res, next) => {
    const start = Date.now();
    
    // Log request
    logger.info(`→ ${req.method} ${req.originalUrl}`, {
      method: req.method,
      url: req.originalUrl,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      userId: req.user?.id,
    });

    // Override res.end to log response
    const originalEnd = res.end;
    res.end = function(...args) {
      const duration = Date.now() - start;
      const statusCode = res.statusCode;
      
      logger.info(`← ${req.method} ${req.originalUrl} ${statusCode} ${duration}ms`, {
        method: req.method,
        url: req.originalUrl,
        statusCode,
        duration,
        userId: req.user?.id,
      });

      originalEnd.apply(this, args);
    };

    next();
  };
};

// Performance timer utility
export const createTimer = (label) => {
  const start = process.hrtime.bigint();
  
  return {
    end: () => {
      const end = process.hrtime.bigint();
      const duration = Number(end - start) / 1e6; // Convert to milliseconds
      logger.debug(`⏱️  ${label}: ${duration.toFixed(2)}ms`);
      return duration;
    }
  };
};

// Structured logging helpers
export const loggers = {
  database: {
    query: (query, params, duration) => {
      logger.debug('📊 Database Query', {
        query,
        params,
        duration,
        type: 'database'
      });
    },
    
    connection: (event, details) => {
      logger.info(`📊 Database ${event}`, {
        ...details,
        type: 'database'
      });
    }
  },

  cache: {
    hit: (key) => {
      logger.debug('🔴 Cache HIT', { key, type: 'cache' });
    },
    
    miss: (key) => {
      logger.debug('🔴 Cache MISS', { key, type: 'cache' });
    },
    
    set: (key, ttl) => {
      logger.debug('🔴 Cache SET', { key, ttl, type: 'cache' });
    }
  },

  auth: {
    login: (userId, success, reason) => {
      logger.info(`🔐 Login ${success ? 'SUCCESS' : 'FAILED'}`, {
        userId,
        reason,
        type: 'auth'
      });
    },
    
    tokenRefresh: (userId) => {
      logger.info('🔐 Token Refresh', { userId, type: 'auth' });
    },
    
    logout: (userId) => {
      logger.info('🔐 Logout', { userId, type: 'auth' });
    }
  },

  api: {
    request: (method, url, userId, duration) => {
      logger.info(`🌐 API ${method} ${url}`, {
        method,
        url,
        userId,
        duration,
        type: 'api'
      });
    },
    
    error: (method, url, error, userId) => {
      logger.error(`🌐 API Error ${method} ${url}`, {
        method,
        url,
        error: error.message,
        stack: error.stack,
        userId,
        type: 'api'
      });
    }
  },

  cloud: {
    request: (provider, service, operation, duration) => {
      logger.info(`☁️  ${provider} ${service} ${operation}`, {
        provider,
        service,
        operation,
        duration,
        type: 'cloud'
      });
    },
    
    error: (provider, service, operation, error) => {
      logger.error(`☁️  ${provider} ${service} ${operation} ERROR`, {
        provider,
        service,
        operation,
        error: error.message,
        type: 'cloud'
      });
    }
  },

  security: {
    suspicious: (event, details) => {
      logger.warn(`🔒 Security Alert: ${event}`, {
        ...details,
        type: 'security'
      });
    },
    
    blocked: (reason, details) => {
      logger.error(`🔒 Request Blocked: ${reason}`, {
        ...details,
        type: 'security'
      });
    }
  }
};

// Export default logger
export default logger;