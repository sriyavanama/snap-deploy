import cron from 'node-cron';
import { logger } from '../utils/logger.js';
import { config } from '../config/index.js';

const jobs = new Map();

export const startCronJobs = () => {
  try {
    logger.info('⏰ Starting cron jobs...');
    
    // Example: Update metrics every 5 minutes
    const metricsJob = cron.schedule('*/5 * * * *', () => {
      logger.debug('📊 Running scheduled metrics update');
      // Update metrics here
    }, {
      scheduled: false
    });
    jobs.set('metrics', metricsJob);
    
    // Example: Check pipeline status every minute
    const pipelineJob = cron.schedule('* * * * *', () => {
      logger.debug('🔄 Checking pipeline statuses');
      // Check pipeline statuses here
    }, {
      scheduled: false
    });
    jobs.set('pipelines', pipelineJob);
    
    // Start all jobs
    jobs.forEach((job, name) => {
      job.start();
      logger.info(`✅ Started cron job: ${name}`);
    });
    
    logger.info('⏰ All cron jobs started successfully');
  } catch (error) {
    logger.error('❌ Failed to start cron jobs:', error);
  }
};

export const stopCronJobs = () => {
  try {
    jobs.forEach((job, name) => {
      job.stop();
      logger.info(`🛑 Stopped cron job: ${name}`);
    });
    jobs.clear();
    logger.info('⏰ All cron jobs stopped');
  } catch (error) {
    logger.error('❌ Failed to stop cron jobs:', error);
  }
};

// Graceful shutdown
process.on('SIGTERM', stopCronJobs);
process.on('SIGINT', stopCronJobs);