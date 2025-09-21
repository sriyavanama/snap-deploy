import { logger } from '../utils/logger.js';
import { metrics } from '../middleware/metrics.js';

let activeConnections = 0;

export const setupSocketHandlers = (io) => {
  try {
    logger.info('🔌 Setting up WebSocket handlers...');
    
    io.on('connection', (socket) => {
      activeConnections++;
      metrics.setWebSocketConnections(activeConnections);
      
      logger.info('🔌 Client connected', { 
        socketId: socket.id,
        totalConnections: activeConnections
      });
      
      // Handle authentication
      socket.on('authenticate', (token) => {
        // Verify token here
        logger.debug('🔐 Socket authentication attempt', { socketId: socket.id });
        socket.emit('authenticated', { success: true });
      });
      
      // Handle pipeline updates subscription
      socket.on('subscribe_pipeline_updates', (pipelineId) => {
        socket.join(`pipeline_${pipelineId}`);
        logger.debug('📊 Subscribed to pipeline updates', { 
          socketId: socket.id, 
          pipelineId 
        });
        metrics.recordWebSocketMessage('subscribe', 'inbound');
      });
      
      // Handle monitoring data subscription
      socket.on('subscribe_monitoring', () => {
        socket.join('monitoring');
        logger.debug('📊 Subscribed to monitoring data', { socketId: socket.id });
        metrics.recordWebSocketMessage('subscribe', 'inbound');
      });
      
      // Handle cost updates subscription
      socket.on('subscribe_costs', () => {
        socket.join('costs');
        logger.debug('💰 Subscribed to cost updates', { socketId: socket.id });
        metrics.recordWebSocketMessage('subscribe', 'inbound');
      });
      
      // Handle disconnection
      socket.on('disconnect', (reason) => {
        activeConnections--;
        metrics.setWebSocketConnections(activeConnections);
        
        logger.info('🔌 Client disconnected', { 
          socketId: socket.id,
          reason,
          totalConnections: activeConnections
        });
      });
      
      // Handle errors
      socket.on('error', (error) => {
        logger.error('❌ WebSocket error', { 
          socketId: socket.id,
          error: error.message
        });
      });
      
      // Send initial connection confirmation
      socket.emit('connected', {
        message: 'Connected to SnapDeploy WebSocket',
        timestamp: new Date().toISOString()
      });
      metrics.recordWebSocketMessage('connected', 'outbound');
    });
    
    // Broadcast pipeline updates
    setInterval(() => {
      io.to('monitoring').emit('monitoring_update', {
        timestamp: new Date(),
        metrics: {
          cpuUsage: Math.random() * 100,
          memoryUsage: Math.random() * 100,
          activeConnections
        }
      });
      metrics.recordWebSocketMessage('monitoring_update', 'outbound');
    }, 10000); // Every 10 seconds
    
    logger.info('✅ WebSocket handlers setup completed');
    
  } catch (error) {
    logger.error('❌ Failed to setup WebSocket handlers:', error);
  }
};

// Helper function to broadcast pipeline status updates
export const broadcastPipelineUpdate = (io, pipelineId, status) => {
  io.to(`pipeline_${pipelineId}`).emit('pipeline_update', {
    pipelineId,
    status,
    timestamp: new Date()
  });
  metrics.recordWebSocketMessage('pipeline_update', 'outbound');
};

// Helper function to broadcast monitoring alerts
export const broadcastMonitoringAlert = (io, alert) => {
  io.to('monitoring').emit('monitoring_alert', {
    ...alert,
    timestamp: new Date()
  });
  metrics.recordWebSocketMessage('monitoring_alert', 'outbound');
};

// Helper function to broadcast cost updates
export const broadcastCostUpdate = (io, costData) => {
  io.to('costs').emit('cost_update', {
    ...costData,
    timestamp: new Date()
  });
  metrics.recordWebSocketMessage('cost_update', 'outbound');
};