import express from 'express';
import { catchAsync } from '../middleware/errorHandler.js';

const router = express.Router();

// Get cost overview
router.get('/', catchAsync(async (req, res) => {
  const mockCosts = {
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
  };

  res.json({ success: true, data: mockCosts });
}));

// Get cost by provider
router.get('/provider/:provider', catchAsync(async (req, res) => {
  const { provider } = req.params;
  
  const mockProviderCosts = {
    provider,
    total: Math.floor(Math.random() * 1000) + 100,
    services: [
      { name: 'Compute', cost: Math.floor(Math.random() * 500) + 50 },
      { name: 'Storage', cost: Math.floor(Math.random() * 200) + 20 },
      { name: 'Network', cost: Math.floor(Math.random() * 100) + 10 }
    ]
  };

  res.json({ success: true, data: mockProviderCosts });
}));

export default router;