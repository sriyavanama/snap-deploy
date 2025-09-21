import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables
dotenv.config({ 
  path: join(__dirname, '../../../.env.local')
});

const requiredEnvVars = [
  'JWT_SECRET',
  'DATABASE_URL'
];

// Validate required environment variables
const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);
if (missingVars.length > 0) {
  console.error('❌ Missing required environment variables:', missingVars.join(', '));
  process.exit(1);
}

export const config = {
  // Server Configuration
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT) || 3001,
  host: process.env.HOST || 'localhost',
  
  // URLs
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  
  // Database Configuration
  database: {
    url: process.env.DATABASE_URL,
    name: process.env.DATABASE_NAME || 'snapdeploy',
    options: {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      maxPoolSize: parseInt(process.env.CONNECTION_POOL_SIZE) || 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    }
  },
  
  // Redis Configuration
  redis: {
    url: process.env.REDIS_URL || 'redis://localhost:6379',
    keyPrefix: 'snapdeploy:',
    ttl: parseInt(process.env.CACHE_TTL) || 3600,
    retryDelayOnFailover: 100,
    maxRetriesPerRequest: 3
  },
  
  // Authentication
  auth: {
    jwtSecret: process.env.JWT_SECRET,
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
    bcryptRounds: 12,
    clerk: {
      publishableKey: process.env.CLERK_PUBLISHABLE_KEY,
      secretKey: process.env.CLERK_SECRET_KEY
    }
  },
  
  // Rate Limiting
  rateLimitWindow: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  rateLimitMax: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  
  // Security
  security: {
    corsOrigin: process.env.CORS_ORIGIN,
    trustProxy: process.env.TRUST_PROXY === 'true',
    sessionSecret: process.env.SESSION_SECRET || process.env.JWT_SECRET,
  },
  
  // Logging
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    format: process.env.LOG_FORMAT || 'combined',
    enableConsole: process.env.NODE_ENV !== 'test',
    enableFile: process.env.LOG_FILE === 'true',
    filename: process.env.LOG_FILE_PATH || 'logs/app.log'
  },
  
  // Cloud Provider Configuration
  cloud: {
    aws: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      region: process.env.AWS_REGION || 'us-east-1',
      enabled: process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY
    },
    azure: {
      clientId: process.env.AZURE_CLIENT_ID,
      clientSecret: process.env.AZURE_CLIENT_SECRET,
      tenantId: process.env.AZURE_TENANT_ID,
      subscriptionId: process.env.AZURE_SUBSCRIPTION_ID,
      enabled: process.env.AZURE_CLIENT_ID && process.env.AZURE_CLIENT_SECRET
    },
    gcp: {
      projectId: process.env.GOOGLE_CLOUD_PROJECT_ID,
      keyFilename: process.env.GOOGLE_CLOUD_KEY_FILE,
      enabled: process.env.GOOGLE_CLOUD_PROJECT_ID && process.env.GOOGLE_CLOUD_KEY_FILE
    }
  },
  
  // Monitoring & Observability
  monitoring: {
    prometheus: {
      url: process.env.PROMETHEUS_URL || 'http://localhost:9090',
      pushGateway: process.env.PROMETHEUS_PUSH_GATEWAY,
      enabled: process.env.ENABLE_METRICS !== 'false'
    },
    grafana: {
      url: process.env.GRAFANA_URL || 'http://localhost:3000',
      apiKey: process.env.GRAFANA_API_KEY,
      enabled: process.env.GRAFANA_API_KEY !== undefined
    },
    jaeger: {
      url: process.env.JAEGER_URL || 'http://localhost:14268',
      enabled: process.env.ENABLE_TRACING === 'true'
    }
  },
  
  // Feature Flags
  features: {
    realCloudIntegration: process.env.ENABLE_REAL_CLOUD_INTEGRATION === 'true',
    costOptimization: process.env.ENABLE_COST_OPTIMIZATION !== 'false',
    aiRecommendations: process.env.ENABLE_AI_RECOMMENDATIONS === 'true',
    securityScanning: process.env.ENABLE_SECURITY_SCANNING !== 'false',
    websockets: process.env.ENABLE_WEBSOCKETS !== 'false',
    graphql: process.env.ENABLE_GRAPHQL !== 'false'
  },
  
  // Performance
  performance: {
    cacheEnabled: process.env.ENABLE_CACHE !== 'false',
    compressionEnabled: process.env.ENABLE_COMPRESSION !== 'false',
    metricsEnabled: process.env.ENABLE_METRICS !== 'false',
    requestTimeout: parseInt(process.env.REQUEST_TIMEOUT) || 30000
  },
  
  // Development
  development: {
    seedDatabase: process.env.SEED_DATABASE === 'true',
    mockCloudServices: process.env.MOCK_CLOUD_SERVICES !== 'false',
    enablePlayground: process.env.ENABLE_PLAYGROUND !== 'false',
    verbose: process.env.VERBOSE === 'true'
  }
};

// Validate configuration based on environment
if (config.nodeEnv === 'production') {
  const productionRequiredVars = [
    'DATABASE_URL',
    'REDIS_URL',
    'JWT_SECRET'
  ];
  
  const missingProdVars = productionRequiredVars.filter(varName => !process.env[varName]);
  if (missingProdVars.length > 0) {
    console.error('❌ Missing required production environment variables:', missingProdVars.join(', '));
    process.exit(1);
  }
}

// Configuration validation functions
export const validateConfig = () => {
  const errors = [];
  
  if (!config.auth.jwtSecret || config.auth.jwtSecret.length < 32) {
    errors.push('JWT_SECRET must be at least 32 characters long');
  }
  
  if (!config.database.url) {
    errors.push('DATABASE_URL is required');
  }
  
  if (config.nodeEnv === 'production') {
    if (config.corsOrigin === '*') {
      errors.push('CORS_ORIGIN should not be * in production');
    }
    
    if (!config.redis.url) {
      errors.push('REDIS_URL is required in production');
    }
  }
  
  return errors;
};

// Check configuration on startup
const configErrors = validateConfig();
if (configErrors.length > 0) {
  console.error('❌ Configuration errors:');
  configErrors.forEach(error => console.error(`  - ${error}`));
  process.exit(1);
}

export default config;