import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = 3001;

// Middleware
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());

// Mock data storage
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
    lastRun: new Date(Date.now() - 3600000).toISOString(),
    nextRun: new Date(Date.now() + 3600000).toISOString(),
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 1800000).toISOString()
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
    lastRun: new Date(Date.now() - 1200000).toISOString(),
    nextRun: null,
    createdAt: new Date(Date.now() - 172800000).toISOString(),
    updatedAt: new Date(Date.now() - 300000).toISOString()
  }
];

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: 'development',
    version: '1.0.0'
  });
});

// Auth routes (mock)
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  
  if (email && password) {
    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          id: '1',
          email: email,
          firstName: 'Demo',
          lastName: 'User',
          role: 'user'
        },
        token: 'mock-jwt-token-' + Date.now()
      }
    });
  } else {
    res.status(400).json({
      success: false,
      message: 'Invalid credentials'
    });
  }
});

// Pipeline routes
app.get('/api/pipelines', (req, res) => {
  const { page = 1, limit = 10, status, provider } = req.query;
  
  let filteredPipelines = [...pipelines];
  
  if (status) {
    filteredPipelines = filteredPipelines.filter(p => p.status === status);
  }
  
  if (provider) {
    filteredPipelines = filteredPipelines.filter(p => p.provider === provider);
  }
  
  const startIndex = (page - 1) * limit;
  const paginatedPipelines = filteredPipelines.slice(startIndex, startIndex + parseInt(limit));
  
  res.json({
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
});

app.get('/api/pipelines/:id', (req, res) => {
  const { id } = req.params;
  const pipeline = pipelines.find(p => p.id === id);
  
  if (!pipeline) {
    return res.status(404).json({
      success: false,
      message: 'Pipeline not found'
    });
  }
  
  res.json({
    success: true,
    data: { pipeline }
  });
});

app.post('/api/pipelines/:id/run', (req, res) => {
  const { id } = req.params;
  const pipelineIndex = pipelines.findIndex(p => p.id === id);
  
  if (pipelineIndex === -1) {
    return res.status(404).json({
      success: false,
      message: 'Pipeline not found'
    });
  }
  
  // Update pipeline status
  pipelines[pipelineIndex] = {
    ...pipelines[pipelineIndex],
    status: 'running',
    lastRun: new Date().toISOString(),
    stages: pipelines[pipelineIndex].stages.map((stage, index) => ({
      ...stage,
      status: index === 0 ? 'running' : 'pending',
      duration: null
    })),
    updatedAt: new Date().toISOString()
  };
  
  // Simulate completion after 10 seconds
  setTimeout(() => {
    const completedIndex = pipelines.findIndex(p => p.id === id);
    if (completedIndex !== -1) {
      pipelines[completedIndex] = {
        ...pipelines[completedIndex],
        status: 'active',
        stages: pipelines[completedIndex].stages.map(stage => ({
          ...stage,
          status: 'success',
          duration: Math.floor(Math.random() * 180) + 30
        })),
        updatedAt: new Date().toISOString()
      };
    }
  }, 10000);
  
  res.json({
    success: true,
    message: 'Pipeline run triggered successfully',
    data: { pipeline: pipelines[pipelineIndex] }
  });
});

// Monitoring routes
app.get('/api/monitoring/metrics', (req, res) => {
  res.json({
    success: true,
    data: {
      system: {
        cpuUsage: Math.random() * 100,
        memoryUsage: Math.random() * 100,
        diskUsage: Math.random() * 100
      },
      application: {
        uptime: process.uptime(),
        requests: Math.floor(Math.random() * 10000),
        errors: Math.floor(Math.random() * 100)
      }
    }
  });
});

// Cost routes
app.get('/api/costs', (req, res) => {
  res.json({
    success: true,
    data: {
      total: 1234.56,
      currency: 'USD',
      period: 'current_month',
      breakdown: {
        aws: 456.78,
        azure: 234.56,
        gcp: 543.22
      },
      trends: [
        { date: '2024-01-01', amount: 800 },
        { date: '2024-01-02', amount: 850 },
        { date: '2024-01-03', amount: 920 }
      ]
    }
  });
});

// Cloud provider routes (fake APIs)
app.get('/api/cloud/providers', (req, res) => {
  res.json({
    success: true,
    data: [
      { 
        name: 'aws', 
        status: 'connected', 
        regions: ['us-east-1', 'us-west-2'],
        services: ['EC2', 'S3', 'Lambda', 'RDS'],
        cost_current_month: 456.78
      },
      { 
        name: 'azure', 
        status: 'connected', 
        regions: ['eastus', 'westus2'],
        services: ['Virtual Machines', 'Storage', 'Functions', 'SQL Database'],
        cost_current_month: 234.56
      },
      { 
        name: 'gcp', 
        status: 'connected', 
        regions: ['us-central1', 'us-west1'],
        services: ['Compute Engine', 'Cloud Storage', 'Cloud Functions', 'Cloud SQL'],
        cost_current_month: 543.22
      }
    ]
  });
});

app.get('/api/cloud/:provider/resources', (req, res) => {
  const { provider } = req.params;
  
  const mockResources = {
    aws: [
      { id: 'i-1234567890abcdef0', type: 'EC2 Instance', name: 'web-server-1', status: 'running', region: 'us-east-1' },
      { id: 'bucket-frontend-assets', type: 'S3 Bucket', name: 'frontend-assets', status: 'active', region: 'us-east-1' },
      { id: 'lambda-api-handler', type: 'Lambda Function', name: 'api-handler', status: 'active', region: 'us-east-1' }
    ],
    azure: [
      { id: 'vm-web-001', type: 'Virtual Machine', name: 'web-vm-1', status: 'running', region: 'eastus' },
      { id: 'storage-assets', type: 'Storage Account', name: 'assets-storage', status: 'active', region: 'eastus' },
      { id: 'func-processor', type: 'Function App', name: 'data-processor', status: 'active', region: 'eastus' }
    ],
    gcp: [
      { id: 'instance-web-1', type: 'Compute Instance', name: 'web-instance-1', status: 'running', region: 'us-central1' },
      { id: 'bucket-uploads', type: 'Cloud Storage', name: 'uploads-bucket', status: 'active', region: 'us-central1' },
      { id: 'function-processor', type: 'Cloud Function', name: 'image-processor', status: 'active', region: 'us-central1' }
    ]
  };
  
  res.json({
    success: true,
    data: mockResources[provider] || []
  });
});

// Fake cloud deployment endpoints
app.post('/api/cloud/:provider/deploy', (req, res) => {
  const { provider } = req.params;
  const { service, region, config } = req.body;
  
  res.json({
    success: true,
    message: `Deployment to ${provider} initiated`,
    data: {
      deploymentId: `deploy-${Date.now()}`,
      provider,
      service,
      region,
      status: 'in_progress',
      estimatedTime: '5-10 minutes'
    }
  });
});

// Serve static files from frontend build
app.use(express.static(join(__dirname, 'dist')));

// Catch-all handler for SPA
app.get('*', (req, res) => {
  res.sendFile(join(__dirname, 'dist', 'index.html'));
});

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
  });
});

// Start server
app.listen(PORT, () => {
  console.log('🚀 SnapDeploy Demo Server running on http://localhost:' + PORT);
  console.log('📊 Health Check: http://localhost:' + PORT + '/health');
  console.log('🌐 Frontend: http://localhost:5173 (start with npm run dev)');
  console.log('📁 API Endpoints available:');
  console.log('  - GET /api/pipelines');
  console.log('  - GET /api/cloud/providers');
  console.log('  - GET /api/monitoring/metrics');
  console.log('  - GET /api/costs');
  console.log('');
  console.log('💡 This demo uses in-memory storage and fake cloud APIs');
});

export default app;