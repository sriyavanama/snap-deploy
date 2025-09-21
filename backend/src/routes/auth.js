import express from 'express';
import { body, validationResult } from 'express-validator';
import bcrypt from 'bcryptjs';
import { clerkClient } from '@clerk/clerk-sdk-node';
import { config } from '../config/index.js';
import { logger } from '../utils/logger.js';
import { AppError, catchAsync, validationError } from '../middleware/errorHandler.js';
import { generateToken, verifyToken } from '../middleware/auth.js';
import { metrics } from '../middleware/metrics.js';

const router = express.Router();

// Validation middleware
const loginValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
];

const registerValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  body('firstName').trim().isLength({ min: 1 }).withMessage('First name is required'),
  body('lastName').trim().isLength({ min: 1 }).withMessage('Last name is required')
];

// Register new user (fallback for non-Clerk auth)
router.post('/register', registerValidation, catchAsync(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw validationError(errors);
  }

  const { email, password, firstName, lastName } = req.body;

  try {
    // Check if user already exists
    // This would typically check your database
    // For now, we'll create a mock user response
    
    // Hash password
    const salt = await bcrypt.genSalt(config.auth.bcryptRounds);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user object (would typically save to database)
    const user = {
      id: Date.now().toString(), // Mock ID
      email,
      firstName,
      lastName,
      hashedPassword,
      role: 'user',
      permissions: ['read'],
      createdAt: new Date(),
      emailVerified: false
    };

    // Generate JWT token
    const token = generateToken({
      id: user.id,
      email: user.email,
      role: user.role,
      permissions: user.permissions
    });

    // Record metrics
    metrics.recordAuthAttempt('register', true);

    logger.info('✅ User registered successfully', { 
      userId: user.id, 
      email: user.email 
    });

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          permissions: user.permissions,
          emailVerified: user.emailVerified
        },
        token
      }
    });

  } catch (error) {
    metrics.recordAuthAttempt('register', false);
    logger.error('❌ Registration failed:', error);
    throw new AppError('Registration failed', 400);
  }
}));

// Login user (fallback for non-Clerk auth)
router.post('/login', loginValidation, catchAsync(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw validationError(errors);
  }

  const { email, password } = req.body;

  try {
    // This would typically query your database for the user
    // For demo purposes, we'll create a mock user
    const mockUser = {
      id: '1',
      email: email,
      hashedPassword: await bcrypt.hash('password123', 12), // Mock hashed password
      firstName: 'Demo',
      lastName: 'User',
      role: 'user',
      permissions: ['read', 'write'],
      emailVerified: true
    };

    // Verify password
    const isValidPassword = await bcrypt.compare(password, mockUser.hashedPassword);
    
    if (!isValidPassword) {
      metrics.recordAuthAttempt('login', false);
      throw new AppError('Invalid credentials', 401);
    }

    // Generate JWT token
    const token = generateToken({
      id: mockUser.id,
      email: mockUser.email,
      role: mockUser.role,
      permissions: mockUser.permissions
    });

    // Record metrics
    metrics.recordAuthAttempt('login', true);

    logger.info('✅ User logged in successfully', { 
      userId: mockUser.id, 
      email: mockUser.email 
    });

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          id: mockUser.id,
          email: mockUser.email,
          firstName: mockUser.firstName,
          lastName: mockUser.lastName,
          role: mockUser.role,
          permissions: mockUser.permissions,
          emailVerified: mockUser.emailVerified
        },
        token
      }
    });

  } catch (error) {
    metrics.recordAuthAttempt('login', false);
    if (error instanceof AppError) {
      throw error;
    }
    logger.error('❌ Login failed:', error);
    throw new AppError('Login failed', 400);
  }
}));

// Clerk webhook handler
router.post('/clerk/webhook', express.raw({ type: 'application/json' }), catchAsync(async (req, res) => {
  try {
    // Verify webhook signature (in production, you should verify this)
    const payload = JSON.parse(req.body.toString());
    const { type, data } = payload;

    logger.info('📥 Clerk webhook received:', { type, userId: data?.id });

    switch (type) {
      case 'user.created':
        // Handle new user creation
        await handleUserCreated(data);
        break;
      
      case 'user.updated':
        // Handle user updates
        await handleUserUpdated(data);
        break;
      
      case 'user.deleted':
        // Handle user deletion
        await handleUserDeleted(data);
        break;
      
      case 'session.created':
        // Handle session creation
        await handleSessionCreated(data);
        break;
      
      case 'session.ended':
        // Handle session end
        await handleSessionEnded(data);
        break;
      
      default:
        logger.info('🤷 Unhandled webhook type:', type);
    }

    res.status(200).json({ success: true });

  } catch (error) {
    logger.error('❌ Clerk webhook error:', error);
    res.status(400).json({ error: 'Webhook processing failed' });
  }
}));

// Get user profile (Clerk-based)
router.get('/profile', catchAsync(async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      throw new AppError('Authorization token required', 401);
    }

    // If using Clerk, verify session
    if (config.auth.clerk.secretKey) {
      const session = await clerkClient.sessions.verifySession(token, {
        secretKey: config.auth.clerk.secretKey
      });

      if (!session) {
        throw new AppError('Invalid session', 401);
      }

      const user = await clerkClient.users.getUser(session.userId);
      
      res.status(200).json({
        success: true,
        data: {
          user: {
            id: user.id,
            email: user.emailAddresses[0]?.emailAddress,
            firstName: user.firstName,
            lastName: user.lastName,
            imageUrl: user.imageUrl,
            role: user.publicMetadata?.role || 'user',
            permissions: user.publicMetadata?.permissions || ['read'],
            emailVerified: user.emailAddresses[0]?.verification?.status === 'verified',
            createdAt: user.createdAt,
            lastSignInAt: user.lastSignInAt
          }
        }
      });
    } else {
      // JWT-based auth fallback
      const decoded = verifyToken(token);
      
      res.status(200).json({
        success: true,
        data: {
          user: {
            id: decoded.id,
            email: decoded.email,
            role: decoded.role,
            permissions: decoded.permissions
          }
        }
      });
    }

  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    logger.error('❌ Profile fetch failed:', error);
    throw new AppError('Failed to fetch profile', 500);
  }
}));

// Refresh token
router.post('/refresh', catchAsync(async (req, res) => {
  try {
    const { refreshToken } = req.body;
    
    if (!refreshToken) {
      throw new AppError('Refresh token required', 400);
    }

    // Verify refresh token
    const decoded = verifyToken(refreshToken);
    
    // Generate new access token
    const newToken = generateToken({
      id: decoded.id,
      email: decoded.email,
      role: decoded.role,
      permissions: decoded.permissions
    });

    res.status(200).json({
      success: true,
      data: {
        token: newToken
      }
    });

  } catch (error) {
    logger.error('❌ Token refresh failed:', error);
    throw new AppError('Invalid refresh token', 401);
  }
}));

// Logout (for JWT-based auth)
router.post('/logout', catchAsync(async (req, res) => {
  try {
    // For JWT, we can't invalidate tokens server-side without a blacklist
    // In a real app, you might want to implement a token blacklist
    
    logger.info('✅ User logged out');
    
    res.status(200).json({
      success: true,
      message: 'Logged out successfully'
    });

  } catch (error) {
    logger.error('❌ Logout failed:', error);
    throw new AppError('Logout failed', 500);
  }
}));

// Forgot password
router.post('/forgot-password', 
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  catchAsync(async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      throw validationError(errors);
    }

    const { email } = req.body;

    try {
      // In a real app, you would:
      // 1. Check if user exists
      // 2. Generate password reset token
      // 3. Send email with reset link
      
      logger.info('🔐 Password reset requested', { email });

      res.status(200).json({
        success: true,
        message: 'If an account with that email exists, a password reset link has been sent.'
      });

    } catch (error) {
      logger.error('❌ Password reset failed:', error);
      throw new AppError('Password reset failed', 500);
    }
  })
);

// Reset password
router.post('/reset-password',
  [
    body('token').notEmpty().withMessage('Reset token is required'),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
  ],
  catchAsync(async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      throw validationError(errors);
    }

    const { token, password } = req.body;

    try {
      // In a real app, you would:
      // 1. Verify reset token
      // 2. Update user password
      // 3. Invalidate reset token

      logger.info('🔐 Password reset completed');

      res.status(200).json({
        success: true,
        message: 'Password reset successfully'
      });

    } catch (error) {
      logger.error('❌ Password reset completion failed:', error);
      throw new AppError('Invalid or expired reset token', 400);
    }
  })
);

// Webhook event handlers
async function handleUserCreated(user) {
  logger.info('👤 New user created via Clerk', { 
    userId: user.id, 
    email: user.email_addresses?.[0]?.email_address 
  });
  
  // Add user to your database if needed
  // await createUserInDatabase(user);
}

async function handleUserUpdated(user) {
  logger.info('👤 User updated via Clerk', { 
    userId: user.id, 
    email: user.email_addresses?.[0]?.email_address 
  });
  
  // Update user in your database if needed
  // await updateUserInDatabase(user);
}

async function handleUserDeleted(user) {
  logger.info('👤 User deleted via Clerk', { userId: user.id });
  
  // Remove user from your database if needed
  // await deleteUserFromDatabase(user.id);
}

async function handleSessionCreated(session) {
  logger.info('🔐 New session created', { 
    sessionId: session.id, 
    userId: session.user_id 
  });
  
  // Track active sessions
  // await trackUserSession(session);
}

async function handleSessionEnded(session) {
  logger.info('🔐 Session ended', { 
    sessionId: session.id, 
    userId: session.user_id 
  });
  
  // Clean up session data
  // await cleanupUserSession(session);
}

export default router;