import express from 'express';
import { catchAsync } from '../middleware/errorHandler.js';

const router = express.Router();

// Get system metrics
router.get('/metrics', catchAsync(async (req, res) => {
  const mockMetrics = {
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
  };

  res.json({ success: true, data: mockMetrics });
}));

// Get alerts
router.get('/alerts', catchAsync(async (req, res) => {
  const mockAlerts = [
    {
      id: '1',
      severity: 'warning',
      message: 'High CPU usage detected',
      timestamp: new Date()
    }
  ];

  res.json({ success: true, data: mockAlerts });
}));

export default router;