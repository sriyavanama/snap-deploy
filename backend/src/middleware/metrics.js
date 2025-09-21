import prometheus from 'prom-client';
import { logger } from '../utils/logger.js';

// Create a Registry which registers the metrics
export const register = new prometheus.Register();

// Add a default label which is added to all metrics
register.setDefaultLabels({
  app: 'snapdeploy-backend',
  environment: process.env.NODE_ENV || 'development'
});

// Enable the collection of default metrics
prometheus.collectDefaultMetrics({
  register,
  timeout: 10000,
  gcDurationBuckets: [0.001, 0.01, 0.1, 1, 2, 5],
  eventLoopMonitoringPrecision: 10
});

// Custom metrics
export const httpRequestDuration = new prometheus.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.1, 0.3, 0.5, 0.7, 1, 3, 5, 7, 10]
});

export const httpRequestsTotal = new prometheus.Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status_code']
});

export const httpRequestsActive = new prometheus.Gauge({
  name: 'http_requests_active',
  help: 'Number of active HTTP requests'
});

export const httpRequestSize = new prometheus.Histogram({
  name: 'http_request_size_bytes',
  help: 'Size of HTTP requests in bytes',
  labelNames: ['method', 'route'],
  buckets: [100, 1000, 5000, 10000, 50000, 100000, 500000, 1000000]
});

export const httpResponseSize = new prometheus.Histogram({
  name: 'http_response_size_bytes',
  help: 'Size of HTTP responses in bytes',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [100, 1000, 5000, 10000, 50000, 100000, 500000, 1000000]
});

// Database metrics
export const databaseConnectionsActive = new prometheus.Gauge({
  name: 'database_connections_active',
  help: 'Number of active database connections'
});

export const databaseQueryDuration = new prometheus.Histogram({
  name: 'database_query_duration_seconds',
  help: 'Duration of database queries in seconds',
  labelNames: ['operation', 'collection'],
  buckets: [0.01, 0.05, 0.1, 0.5, 1, 2, 5]
});

export const databaseQueriesTotal = new prometheus.Counter({
  name: 'database_queries_total',
  help: 'Total number of database queries',
  labelNames: ['operation', 'collection', 'status']
});

// Cache metrics
export const cacheOperationsTotal = new prometheus.Counter({
  name: 'cache_operations_total',
  help: 'Total number of cache operations',
  labelNames: ['operation', 'status']
});

export const cacheHitRate = new prometheus.Gauge({
  name: 'cache_hit_rate',
  help: 'Cache hit rate percentage'
});

export const cacheDuration = new prometheus.Histogram({
  name: 'cache_operation_duration_seconds',
  help: 'Duration of cache operations in seconds',
  labelNames: ['operation'],
  buckets: [0.001, 0.005, 0.01, 0.05, 0.1, 0.5, 1]
});

// Authentication metrics
export const authAttemptsTotal = new prometheus.Counter({
  name: 'auth_attempts_total',
  help: 'Total number of authentication attempts',
  labelNames: ['method', 'status']
});

export const authTokensActive = new prometheus.Gauge({
  name: 'auth_tokens_active',
  help: 'Number of active authentication tokens'
});

// Cloud service metrics
export const cloudApiCallsTotal = new prometheus.Counter({
  name: 'cloud_api_calls_total',
  help: 'Total number of cloud API calls',
  labelNames: ['provider', 'service', 'operation', 'status']
});

export const cloudApiCallDuration = new prometheus.Histogram({
  name: 'cloud_api_call_duration_seconds',
  help: 'Duration of cloud API calls in seconds',
  labelNames: ['provider', 'service', 'operation'],
  buckets: [0.1, 0.5, 1, 2, 5, 10, 30]
});

// Error metrics
export const errorsTotal = new prometheus.Counter({
  name: 'errors_total',
  help: 'Total number of errors',
  labelNames: ['type', 'route', 'status_code']
});

// WebSocket metrics
export const websocketConnectionsActive = new prometheus.Gauge({
  name: 'websocket_connections_active',
  help: 'Number of active WebSocket connections'
});

export const websocketMessagesTotal = new prometheus.Counter({
  name: 'websocket_messages_total',
  help: 'Total number of WebSocket messages',
  labelNames: ['type', 'direction']
});

// Business metrics
export const deploymentsTotal = new prometheus.Counter({
  name: 'deployments_total',
  help: 'Total number of deployments',
  labelNames: ['status', 'provider', 'environment']
});

export const pipelinesActive = new prometheus.Gauge({
  name: 'pipelines_active',
  help: 'Number of active pipelines'
});

export const costsTotal = new prometheus.Gauge({
  name: 'costs_total_usd',
  help: 'Total costs in USD',
  labelNames: ['provider', 'service', 'period']
});

// Register all metrics
register.registerMetric(httpRequestDuration);
register.registerMetric(httpRequestsTotal);
register.registerMetric(httpRequestsActive);
register.registerMetric(httpRequestSize);
register.registerMetric(httpResponseSize);
register.registerMetric(databaseConnectionsActive);
register.registerMetric(databaseQueryDuration);
register.registerMetric(databaseQueriesTotal);
register.registerMetric(cacheOperationsTotal);
register.registerMetric(cacheHitRate);
register.registerMetric(cacheDuration);
register.registerMetric(authAttemptsTotal);
register.registerMetric(authTokensActive);
register.registerMetric(cloudApiCallsTotal);
register.registerMetric(cloudApiCallDuration);
register.registerMetric(errorsTotal);
register.registerMetric(websocketConnectionsActive);
register.registerMetric(websocketMessagesTotal);
register.registerMetric(deploymentsTotal);
register.registerMetric(pipelinesActive);
register.registerMetric(costsTotal);

// Middleware to collect HTTP metrics
export const metricsMiddleware = (req, res, next) => {
  const start = Date.now();
  
  // Increment active requests
  httpRequestsActive.inc();
  
  // Track request size
  const requestSize = parseInt(req.get('Content-Length')) || 0;
  if (requestSize > 0) {
    httpRequestSize.observe(
      { method: req.method, route: req.route?.path || req.path },
      requestSize
    );
  }
  
  // Override res.end to capture metrics when response is sent
  const originalEnd = res.end;
  res.end = function(chunk, encoding) {
    const duration = (Date.now() - start) / 1000;
    const route = req.route?.path || req.path || 'unknown';
    const statusCode = res.statusCode.toString();
    
    // Record metrics
    httpRequestDuration.observe(
      { method: req.method, route, status_code: statusCode },
      duration
    );
    
    httpRequestsTotal.inc({
      method: req.method,
      route,
      status_code: statusCode
    });
    
    // Track response size
    const responseSize = parseInt(res.get('Content-Length')) || (chunk ? Buffer.byteLength(chunk, encoding) : 0);
    if (responseSize > 0) {
      httpResponseSize.observe(
        { method: req.method, route, status_code: statusCode },
        responseSize
      );
    }
    
    // Track errors
    if (res.statusCode >= 400) {
      const errorType = res.statusCode >= 500 ? 'server_error' : 'client_error';
      errorsTotal.inc({
        type: errorType,
        route,
        status_code: statusCode
      });
    }
    
    // Decrement active requests
    httpRequestsActive.dec();
    
    // Log request for monitoring
    logger.debug('📊 Request metrics:', {
      method: req.method,
      route,
      statusCode: res.statusCode,
      duration: `${duration.toFixed(3)}s`,
      requestSize,
      responseSize
    });
    
    originalEnd.call(this, chunk, encoding);
  };
  
  next();
};

// Helper functions for custom metrics
export const metrics = {
  // Database metrics helpers
  recordDatabaseQuery: (operation, collection, duration, success = true) => {
    const labels = { operation, collection, status: success ? 'success' : 'error' };
    databaseQueryDuration.observe({ operation, collection }, duration);
    databaseQueriesTotal.inc(labels);
  },
  
  setDatabaseConnections: (count) => {
    databaseConnectionsActive.set(count);
  },
  
  // Cache metrics helpers
  recordCacheOperation: (operation, duration, success = true) => {
    const labels = { operation, status: success ? 'hit' : 'miss' };
    cacheOperationsTotal.inc(labels);
    cacheDuration.observe({ operation }, duration);
  },
  
  updateCacheHitRate: (rate) => {
    cacheHitRate.set(rate);
  },
  
  // Authentication metrics helpers
  recordAuthAttempt: (method, success = true) => {
    authAttemptsTotal.inc({
      method,
      status: success ? 'success' : 'failure'
    });
  },
  
  setActiveTokens: (count) => {
    authTokensActive.set(count);
  },
  
  // Cloud metrics helpers
  recordCloudApiCall: (provider, service, operation, duration, success = true) => {
    const labels = { provider, service, operation, status: success ? 'success' : 'error' };
    cloudApiCallsTotal.inc(labels);
    cloudApiCallDuration.observe({ provider, service, operation }, duration);
  },
  
  // WebSocket metrics helpers
  setWebSocketConnections: (count) => {
    websocketConnectionsActive.set(count);
  },
  
  recordWebSocketMessage: (type, direction) => {
    websocketMessagesTotal.inc({ type, direction });
  },
  
  // Business metrics helpers
  recordDeployment: (status, provider, environment) => {
    deploymentsTotal.inc({ status, provider, environment });
  },
  
  setActivePipelines: (count) => {
    pipelinesActive.set(count);
  },
  
  updateCosts: (provider, service, period, amount) => {
    costsTotal.set({ provider, service, period }, amount);
  }
};

// Health check for metrics endpoint
export const metricsHealthCheck = async () => {
  try {
    const metricsData = await register.metrics();
    return {
      status: 'healthy',
      metricsCount: metricsData.split('\n').filter(line => line.trim() && !line.startsWith('#')).length,
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    logger.error('❌ Metrics health check failed:', error);
    return {
      status: 'unhealthy',
      error: error.message,
      timestamp: new Date().toISOString()
    };
  }
};

// Clear all metrics (useful for testing)
export const clearMetrics = () => {
  register.clear();
  logger.info('📊 All metrics cleared');
};

export default {
  register,
  metricsMiddleware,
  metrics,
  metricsHealthCheck,
  clearMetrics
};