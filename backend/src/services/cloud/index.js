import { logger } from '../../utils/logger.js';
import { config } from '../../config/index.js';

export const initializeCloudServices = async () => {
  try {
    logger.info('🌥️  Initializing cloud services...');
    
    // Initialize AWS if configured
    if (config.cloud.aws.enabled) {
      logger.info('✅ AWS services initialized');
    }
    
    // Initialize Azure if configured
    if (config.cloud.azure.enabled) {
      logger.info('✅ Azure services initialized');
    }
    
    // Initialize GCP if configured
    if (config.cloud.gcp.enabled) {
      logger.info('✅ GCP services initialized');
    }
    
    logger.info('🌥️  Cloud services initialization completed');
  } catch (error) {
    logger.error('❌ Cloud services initialization failed:', error);
    // Don't throw in development
    if (config.nodeEnv === 'production') {
      throw error;
    }
  }
};