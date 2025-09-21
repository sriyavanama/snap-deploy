import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { ApolloServer } from 'apollo-server-express';

import { config } from './config/index.js';
import { connectDatabase } from './config/database.js';
import { connectRedis } from './config/redis.js';
import { logger } from './utils/logger.js';
import { errorHandler } from './middleware/errorHandler.js';
import { authMiddleware } from './middleware/auth.js';
import { metricsMiddleware, register as metricsRegister } from './middleware/metrics.js';

// Import routes
import authRoutes from './routes/auth.js';
import pipelineRoutes from './routes/pipelines.js';
import monitoringRoutes from './routes/monitoring.js';
import costsRoutes from './routes/costs.js';
import cloudRoutes from './routes/cloud.js';
import healthRoutes from './routes/health.js';

// Import GraphQL
import { typeDefs, resolvers } from './graphql/index.js';

// Import services
import { initializeCloudServices } from './services/cloud/index.js';
import { startCronJobs } from './services/scheduler.js';
import { setupSocketHandlers } from './services/websocket.js';

const app = express();
const httpServer = createServer(app);

// Initialize Socket.IO
const io = new SocketIOServer(httpServer, {
  cors: {
    origin: config.corsOrigin,
    methods: ['GET', 'POST']
  }
});

// Basic middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
}));

app.use(compression());
app.use(cors({
  origin: config.corsOrigin,
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: config.rateLimitWindow,
  max: config.rateLimitMax,
  message: {
    error: 'Too many requests from this IP, please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(limiter);

// Logging
app.use(morgan('combined', {
  stream: {
    write: (message) => logger.info(message.trim())
  }
}));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Metrics middleware
app.use(metricsMiddleware);

// Routes
app.use('/health', healthRoutes);
app.use('/metrics', (req, res) => {
  res.set('Content-Type', metricsRegister.contentType);
  res.end(metricsRegister.metrics());
});

// API routes
const apiRouter = express.Router();

// Public routes
apiRouter.use('/auth', authRoutes);

// Protected routes
apiRouter.use('/pipelines', authMiddleware, pipelineRoutes);
apiRouter.use('/monitoring', authMiddleware, monitoringRoutes);
apiRouter.use('/costs', authMiddleware, costsRoutes);
apiRouter.use('/cloud', authMiddleware, cloudRoutes);

app.use('/api', apiRouter);

// GraphQL Setup
async function startApolloServer() {
  const apolloServer = new ApolloServer({
    typeDefs,
    resolvers,
    context: ({ req }) => {
      const token = req.headers.authorization?.replace('Bearer ', '');
      return {
        token,
        user: req.user
      };
    },
    introspection: config.nodeEnv !== 'production',
    playground: config.nodeEnv !== 'production'
  });

  await apolloServer.start();
  apolloServer.applyMiddleware({ 
    app, 
    path: '/graphql',
    cors: false // Already configured above
  });

  logger.info(`🚀 GraphQL Server ready at http://localhost:${config.port}${apolloServer.graphqlPath}`);
}

// Error handling
app.use(errorHandler);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    path: req.originalUrl
  });
});

// Graceful shutdown
const gracefulShutdown = () => {
  logger.info('🛑 Received shutdown signal, starting graceful shutdown...');
  
  httpServer.close(() => {
    logger.info('✅ HTTP server closed');
    process.exit(0);
  });

  // Force close after 10 seconds
  setTimeout(() => {
    logger.error('❌ Forceful shutdown after timeout');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);

// Unhandled promise rejection handler
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Uncaught exception handler
process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  process.exit(1);
});

// Start server
async function startServer() {
  try {
    // Connect to databases
    await connectDatabase();
    await connectRedis();

    // Initialize services
    await initializeCloudServices();

    // Start cron jobs
    startCronJobs();

    // Setup WebSocket handlers
    setupSocketHandlers(io);

    // Start GraphQL server
    await startApolloServer();

    // Start HTTP server
    const server = httpServer.listen(config.port, () => {
      logger.info(`🚀 Server running on port ${config.port}`);
      logger.info(`📊 Metrics available at http://localhost:${config.port}/metrics`);
      logger.info(`🏥 Health check at http://localhost:${config.port}/health`);
      logger.info(`🌐 Environment: ${config.nodeEnv}`);
      
      if (config.nodeEnv === 'development') {
        logger.info(`🎮 GraphQL Playground at http://localhost:${config.port}/graphql`);
      }
    });

    // Handle server errors
    server.on('error', (error) => {
      if (error.code === 'EADDRINUSE') {
        logger.error(`❌ Port ${config.port} is already in use`);
      } else {
        logger.error('❌ Server error:', error);
      }
      process.exit(1);
    });

  } catch (error) {
    logger.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

// Export for testing
export { app, io };

// Start the server if this file is run directly
if (import.meta.url === `file://${process.argv[1]}`) {
  startServer();
}