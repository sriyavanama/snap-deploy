import express from 'express';
import { body, query, param, validationResult } from 'express-validator';
import { logger } from '../utils/logger.js';
import { AppError, catchAsync, validationError } from '../middleware/errorHandler.js';
import { requireRole, requirePermission } from '../middleware/auth.js';
import { metrics } from '../middleware/metrics.js';

const router = express.Router();

// Mock data for pipelines
let pipelines = [
  {
    id: '1',
    name: 'Frontend Deployment Pipeline',
    description: 'CI/CD pipeline for React frontend application',
    status: 'active',
    provider: 'aws',
    environment: 'production',
    repository: 'https://github.com/company/frontend-app',
    branch: 'main',
    stages: [
      { name: 'Build', status: 'success', duration: 120 },
      { name: 'Test', status: 'success', duration: 85 },
      { name: 'Deploy', status: 'success', duration: 45 }
    ],
    lastRun: new Date(Date.now() - 3600000), // 1 hour ago
    nextRun: new Date(Date.now() + 3600000),  // 1 hour from now
    createdAt: new Date(Date.now() - 86400000), // 1 day ago
    updatedAt: new Date(Date.now() - 1800000)   // 30 minutes ago
  },
  {
    id: '2',
    name: 'Backend API Pipeline',
    description: 'CI/CD pipeline for Node.js backend API',
    status: 'running',
    provider: 'azure',
    environment: 'staging',
    repository: 'https://github.com/company/backend-api',
    branch: 'develop',
    stages: [
      { name: 'Build', status: 'success', duration: 95 },
      { name: 'Test', status: 'running', duration: null },
      { name: 'Deploy', status: 'pending', duration: null }
    ],
    lastRun: new Date(Date.now() - 1200000), // 20 minutes ago
    nextRun: null,
    createdAt: new Date(Date.now() - 172800000), // 2 days ago
    updatedAt: new Date(Date.now() - 300000)     // 5 minutes ago
  }
];

// Get all pipelines
router.get('/', 
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('status').optional().isIn(['active', 'inactive', 'running', 'failed']),
  query('provider').optional().isIn(['aws', 'azure', 'gcp']),
  catchAsync(async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      throw validationError(errors);
    }

    const { page = 1, limit = 10, status, provider } = req.query;
    
    let filteredPipelines = [...pipelines];
    
    // Apply filters
    if (status) {
      filteredPipelines = filteredPipelines.filter(p => p.status === status);
    }
    
    if (provider) {
      filteredPipelines = filteredPipelines.filter(p => p.provider === provider);
    }
    
    // Pagination
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + parseInt(limit);
    const paginatedPipelines = filteredPipelines.slice(startIndex, endIndex);
    
    res.status(200).json({
      success: true,
      data: {
        pipelines: paginatedPipelines,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: filteredPipelines.length,
          pages: Math.ceil(filteredPipelines.length / limit)
        }
      }
    });
  })
);

// Get pipeline by ID
router.get('/:id',
  param('id').notEmpty().withMessage('Pipeline ID is required'),
  catchAsync(async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      throw validationError(errors);
    }

    const { id } = req.params;
    const pipeline = pipelines.find(p => p.id === id);
    
    if (!pipeline) {
      throw new AppError('Pipeline not found', 404);
    }
    
    res.status(200).json({
      success: true,
      data: { pipeline }
    });
  })
);

// Create new pipeline
router.post('/',
  requirePermission('create_pipeline'),
  [
    body('name').trim().isLength({ min: 3, max: 100 }).withMessage('Name must be 3-100 characters'),
    body('description').trim().isLength({ min: 10, max: 500 }).withMessage('Description must be 10-500 characters'),
    body('provider').isIn(['aws', 'azure', 'gcp']).withMessage('Provider must be aws, azure, or gcp'),
    body('environment').isIn(['development', 'staging', 'production']).withMessage('Invalid environment'),
    body('repository').isURL().withMessage('Repository must be a valid URL'),
    body('branch').trim().isLength({ min: 1 }).withMessage('Branch is required')
  ],
  catchAsync(async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      throw validationError(errors);
    }

    const { name, description, provider, environment, repository, branch } = req.body;
    
    // Check if pipeline name already exists
    if (pipelines.some(p => p.name.toLowerCase() === name.toLowerCase())) {
      throw new AppError('Pipeline name already exists', 409);
    }
    
    const newPipeline = {
      id: Date.now().toString(),
      name,
      description,
      provider,
      environment,
      repository,
      branch,
      status: 'inactive',
      stages: [
        { name: 'Build', status: 'pending', duration: null },
        { name: 'Test', status: 'pending', duration: null },
        { name: 'Deploy', status: 'pending', duration: null }
      ],
      lastRun: null,
      nextRun: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      userId: req.user.id
    };
    
    pipelines.push(newPipeline);
    
    // Record metrics
    metrics.recordDeployment('created', provider, environment);
    
    logger.info('✅ Pipeline created successfully', {
      pipelineId: newPipeline.id,
      name: newPipeline.name,
      provider,
      userId: req.user.id
    });
    
    res.status(201).json({
      success: true,
      message: 'Pipeline created successfully',
      data: { pipeline: newPipeline }
    });
  })
);

// Update pipeline
router.put('/:id',
  requirePermission('update_pipeline'),
  param('id').notEmpty().withMessage('Pipeline ID is required'),
  [
    body('name').optional().trim().isLength({ min: 3, max: 100 }),
    body('description').optional().trim().isLength({ min: 10, max: 500 }),
    body('provider').optional().isIn(['aws', 'azure', 'gcp']),
    body('environment').optional().isIn(['development', 'staging', 'production']),
    body('repository').optional().isURL(),
    body('branch').optional().trim().isLength({ min: 1 })
  ],
  catchAsync(async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      throw validationError(errors);
    }

    const { id } = req.params;
    const pipelineIndex = pipelines.findIndex(p => p.id === id);
    
    if (pipelineIndex === -1) {
      throw new AppError('Pipeline not found', 404);
    }
    
    // Update pipeline
    pipelines[pipelineIndex] = {
      ...pipelines[pipelineIndex],
      ...req.body,
      updatedAt: new Date()
    };
    
    logger.info('✅ Pipeline updated successfully', {
      pipelineId: id,
      userId: req.user.id
    });
    
    res.status(200).json({
      success: true,
      message: 'Pipeline updated successfully',
      data: { pipeline: pipelines[pipelineIndex] }
    });
  })
);

// Delete pipeline
router.delete('/:id',
  requirePermission('delete_pipeline'),
  param('id').notEmpty().withMessage('Pipeline ID is required'),
  catchAsync(async (req, res) => {
    const { id } = req.params;
    const pipelineIndex = pipelines.findIndex(p => p.id === id);
    
    if (pipelineIndex === -1) {
      throw new AppError('Pipeline not found', 404);
    }
    
    const deletedPipeline = pipelines.splice(pipelineIndex, 1)[0];
    
    logger.info('✅ Pipeline deleted successfully', {
      pipelineId: id,
      name: deletedPipeline.name,
      userId: req.user.id
    });
    
    res.status(200).json({
      success: true,
      message: 'Pipeline deleted successfully'
    });
  })
);

// Trigger pipeline run
router.post('/:id/run',
  requirePermission('run_pipeline'),
  param('id').notEmpty().withMessage('Pipeline ID is required'),
  catchAsync(async (req, res) => {
    const { id } = req.params;
    const pipelineIndex = pipelines.findIndex(p => p.id === id);
    
    if (pipelineIndex === -1) {
      throw new AppError('Pipeline not found', 404);
    }
    
    const pipeline = pipelines[pipelineIndex];
    
    if (pipeline.status === 'running') {
      throw new AppError('Pipeline is already running', 409);
    }
    
    // Update pipeline status
    pipelines[pipelineIndex] = {
      ...pipeline,
      status: 'running',
      lastRun: new Date(),
      stages: pipeline.stages.map((stage, index) => ({
        ...stage,
        status: index === 0 ? 'running' : 'pending',
        duration: null
      })),
      updatedAt: new Date()
    };
    
    // Record metrics
    metrics.recordDeployment('started', pipeline.provider, pipeline.environment);
    
    logger.info('✅ Pipeline run triggered', {
      pipelineId: id,
      name: pipeline.name,
      userId: req.user.id
    });
    
    // Simulate pipeline completion after a delay
    setTimeout(() => {
      const completedPipelineIndex = pipelines.findIndex(p => p.id === id);
      if (completedPipelineIndex !== -1) {
        pipelines[completedPipelineIndex] = {
          ...pipelines[completedPipelineIndex],
          status: 'active',
          stages: pipelines[completedPipelineIndex].stages.map(stage => ({
            ...stage,
            status: 'success',
            duration: Math.floor(Math.random() * 180) + 30 // Random duration 30-210s
          })),
          updatedAt: new Date()
        };
        
        metrics.recordDeployment('completed', pipeline.provider, pipeline.environment);
      }
    }, 30000); // Complete after 30 seconds
    
    res.status(200).json({
      success: true,
      message: 'Pipeline run triggered successfully',
      data: { pipeline: pipelines[pipelineIndex] }
    });
  })
);

// Get pipeline logs
router.get('/:id/logs',
  param('id').notEmpty().withMessage('Pipeline ID is required'),
  query('stage').optional().isString(),
  query('lines').optional().isInt({ min: 1, max: 1000 }),
  catchAsync(async (req, res) => {
    const { id } = req.params;
    const { stage, lines = 100 } = req.query;
    
    const pipeline = pipelines.find(p => p.id === id);
    
    if (!pipeline) {
      throw new AppError('Pipeline not found', 404);
    }
    
    // Mock log entries
    const logs = Array.from({ length: parseInt(lines) }, (_, i) => ({
      timestamp: new Date(Date.now() - (parseInt(lines) - i) * 1000),
      level: ['info', 'warn', 'error'][Math.floor(Math.random() * 3)],
      stage: stage || ['build', 'test', 'deploy'][Math.floor(Math.random() * 3)],
      message: `Log entry ${i + 1} for pipeline ${pipeline.name}`,
      details: `Sample log message with some details about the process`
    }));
    
    res.status(200).json({
      success: true,
      data: {
        logs,
        metadata: {
          pipelineId: id,
          pipelineName: pipeline.name,
          stage,
          totalLines: logs.length,
          requestedLines: parseInt(lines)
        }
      }
    });
  })
);

// Get pipeline statistics
router.get('/:id/stats',
  param('id').notEmpty().withMessage('Pipeline ID is required'),
  query('period').optional().isIn(['7d', '30d', '90d']),
  catchAsync(async (req, res) => {
    const { id } = req.params;
    const { period = '30d' } = req.query;
    
    const pipeline = pipelines.find(p => p.id === id);
    
    if (!pipeline) {
      throw new AppError('Pipeline not found', 404);
    }
    
    // Mock statistics
    const stats = {
      totalRuns: Math.floor(Math.random() * 100) + 20,
      successRate: (Math.random() * 30 + 70).toFixed(1), // 70-100%
      averageDuration: Math.floor(Math.random() * 300) + 120, // 2-7 minutes
      failureRate: (Math.random() * 30).toFixed(1), // 0-30%
      deploymentFrequency: Math.floor(Math.random() * 10) + 1, // 1-10 per day
      leadTime: Math.floor(Math.random() * 1440) + 60, // 1-24 hours in minutes
      meanTimeToRecovery: Math.floor(Math.random() * 120) + 30, // 30-150 minutes
      changeFailureRate: (Math.random() * 15).toFixed(1), // 0-15%
      period,
      generatedAt: new Date()
    };
    
    res.status(200).json({
      success: true,
      data: {
        pipelineId: id,
        stats
      }
    });
  })
);

export default router;