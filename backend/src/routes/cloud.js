import express from 'express';
import { catchAsync } from '../middleware/errorHandler.js';

const router = express.Router();

// Get cloud providers status
router.get('/providers', catchAsync(async (req, res) => {
  const providers = [
    { name: 'aws', status: 'connected', regions: ['us-east-1', 'us-west-2'] },
    { name: 'azure', status: 'connected', regions: ['eastus', 'westus2'] },
    { name: 'gcp', status: 'disconnected', regions: [] }
  ];

  res.json({ success: true, data: providers });
}));

// Get cloud resources
router.get('/:provider/resources', catchAsync(async (req, res) => {
  const { provider } = req.params;
  
  const mockResources = [
    { id: '1', type: 'compute', name: `${provider}-instance-1`, status: 'running' },
    { id: '2', type: 'storage', name: `${provider}-bucket-1`, status: 'active' }
  ];

  res.json({ success: true, data: mockResources });
}));

export default router;