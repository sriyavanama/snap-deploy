import jwt from 'jsonwebtoken';
import { config } from '../config/index.js';
import { logger } from '../utils/logger.js';
import { AppError, authErrors } from './errorHandler.js';
import { clerkClient } from '@clerk/clerk-sdk-node';

// JWT Authentication Middleware
export const authMiddleware = async (req, res, next) => {
  try {
    // Check for token in Authorization header
    let token = req.headers.authorization;
    
    if (!token || !token.startsWith('Bearer ')) {
      return next(authErrors.tokenMissing());
    }
    
    // Extract token
    token = token.split(' ')[1];
    
    // Verify JWT token
    const decoded = jwt.verify(token, config.auth.jwtSecret);
    
    // Add user to request object
    req.user = {
      id: decoded.id || decoded.userId,
      email: decoded.email,
      role: decoded.role || 'user',
      permissions: decoded.permissions || []
    };
    
    logger.debug('🔐 User authenticated:', { userId: req.user.id, email: req.user.email });
    next();
    
  } catch (error) {
    logger.error('❌ Authentication error:', error.message);
    
    if (error.name === 'TokenExpiredError') {
      return next(authErrors.tokenExpired());
    }
    
    if (error.name === 'JsonWebTokenError') {
      return next(authErrors.tokenInvalid());
    }
    
    return next(authErrors.tokenInvalid());
  }
};

// Clerk Authentication Middleware
export const clerkAuthMiddleware = async (req, res, next) => {
  try {
    // Get session token from clerk
    const sessionToken = req.headers.authorization?.replace('Bearer ', '');
    
    if (!sessionToken) {
      return next(authErrors.tokenMissing());
    }
    
    // Verify session with Clerk
    const session = await clerkClient.sessions.verifySession(sessionToken, {
      secretKey: config.auth.clerk.secretKey
    });
    
    if (!session || !session.userId) {
      return next(authErrors.tokenInvalid());
    }
    
    // Get user details from Clerk
    const user = await clerkClient.users.getUser(session.userId);
    
    req.user = {
      id: user.id,
      email: user.emailAddresses[0]?.emailAddress,
      firstName: user.firstName,
      lastName: user.lastName,
      imageUrl: user.imageUrl,
      role: user.publicMetadata?.role || 'user',
      permissions: user.publicMetadata?.permissions || []
    };
    
    logger.debug('🔐 Clerk user authenticated:', { userId: req.user.id, email: req.user.email });
    next();
    
  } catch (error) {
    logger.error('❌ Clerk authentication error:', error.message);
    return next(authErrors.tokenInvalid());
  }
};

// Optional Authentication - doesn't fail if no token provided
export const optionalAuth = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      req.user = null;
      return next();
    }
    
    const decoded = jwt.verify(token, config.auth.jwtSecret);
    req.user = {
      id: decoded.id || decoded.userId,
      email: decoded.email,
      role: decoded.role || 'user'
    };
    
    next();
  } catch (error) {
    req.user = null;
    next();
  }
};

// Role-based Authorization Middleware
export const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(authErrors.tokenMissing());
    }
    
    if (!roles.includes(req.user.role)) {
      logger.warn('🔒 Insufficient permissions:', { 
        userId: req.user.id, 
        userRole: req.user.role, 
        requiredRoles: roles 
      });
      return next(authErrors.insufficientPermissions());
    }
    
    next();
  };
};

// Permission-based Authorization Middleware
export const requirePermission = (permission) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(authErrors.tokenMissing());
    }
    
    if (!req.user.permissions.includes(permission)) {
      logger.warn('🔒 Missing permission:', { 
        userId: req.user.id, 
        userPermissions: req.user.permissions, 
        requiredPermission: permission 
      });
      return next(authErrors.insufficientPermissions());
    }
    
    next();
  };
};

// Resource ownership check
export const requireOwnership = (resourceIdParam = 'id', resourceModel = null) => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return next(authErrors.tokenMissing());
      }
      
      const resourceId = req.params[resourceIdParam];
      
      // If admin, skip ownership check
      if (req.user.role === 'admin') {
        return next();
      }
      
      // If no model provided, just check if user ID matches resource ID
      if (!resourceModel) {
        if (resourceId !== req.user.id) {
          return next(authErrors.insufficientPermissions());
        }
        return next();
      }
      
      // Check database for resource ownership
      const resource = await resourceModel.findById(resourceId);
      if (!resource) {
        return next(new AppError('Resource not found', 404));
      }
      
      if (resource.userId && resource.userId.toString() !== req.user.id) {
        return next(authErrors.insufficientPermissions());
      }
      
      if (resource.owner && resource.owner.toString() !== req.user.id) {
        return next(authErrors.insufficientPermissions());
      }
      
      req.resource = resource;
      next();
      
    } catch (error) {
      logger.error('❌ Ownership check error:', error.message);
      next(new AppError('Authorization check failed', 500));
    }
  };
};

// API Key Authentication (for external services)
export const apiKeyAuth = async (req, res, next) => {
  try {
    const apiKey = req.headers['x-api-key'];
    
    if (!apiKey) {
      return next(new AppError('API key is required', 401));
    }
    
    // In a real application, you would validate this against a database
    // For now, we'll use a simple check
    const validApiKeys = process.env.VALID_API_KEYS?.split(',') || [];
    
    if (!validApiKeys.includes(apiKey)) {
      return next(new AppError('Invalid API key', 401));
    }
    
    req.apiAuthenticated = true;
    next();
    
  } catch (error) {
    logger.error('❌ API key authentication error:', error.message);
    next(new AppError('API authentication failed', 401));
  }
};

// Rate limiting per user
export const userRateLimit = (maxRequests = 100, windowMs = 15 * 60 * 1000) => {
  const requests = new Map();
  
  return (req, res, next) => {
    const userId = req.user?.id || req.ip;
    const now = Date.now();
    const windowStart = now - windowMs;
    
    // Get user's request history
    if (!requests.has(userId)) {
      requests.set(userId, []);
    }
    
    const userRequests = requests.get(userId);
    
    // Remove old requests outside the window
    const validRequests = userRequests.filter(timestamp => timestamp > windowStart);
    
    // Check if limit exceeded
    if (validRequests.length >= maxRequests) {
      return next(new AppError('Rate limit exceeded', 429));
    }
    
    // Add current request
    validRequests.push(now);
    requests.set(userId, validRequests);
    
    next();
  };
};

// Session validation
export const validateSession = async (req, res, next) => {
  try {
    const sessionId = req.headers['x-session-id'] || req.cookies.sessionId;
    
    if (!sessionId) {
      return next(authErrors.tokenMissing());
    }
    
    // Validate session (implement your session store logic)
    const session = await validateSessionFromStore(sessionId);
    
    if (!session) {
      return next(authErrors.tokenInvalid());
    }
    
    req.session = session;
    req.user = session.user;
    
    next();
    
  } catch (error) {
    logger.error('❌ Session validation error:', error.message);
    next(authErrors.tokenInvalid());
  }
};

// Helper function to validate session from store (implement based on your session storage)
const validateSessionFromStore = async (sessionId) => {
  // This should connect to your session store (Redis, Database, etc.)
  // For now, return null to indicate session not found
  return null;
};

// Extract user info from different auth methods
export const extractUser = (req) => {
  return {
    id: req.user?.id,
    email: req.user?.email,
    role: req.user?.role || 'user',
    permissions: req.user?.permissions || [],
    isAuthenticated: !!req.user,
    isAdmin: req.user?.role === 'admin',
    isOwner: (resourceUserId) => req.user?.id === resourceUserId
  };
};

// Generate JWT token
export const generateToken = (payload, expiresIn = config.auth.jwtExpiresIn) => {
  return jwt.sign(payload, config.auth.jwtSecret, { expiresIn });
};

// Verify JWT token
export const verifyToken = (token) => {
  try {
    return jwt.verify(token, config.auth.jwtSecret);
  } catch (error) {
    throw new AppError('Invalid token', 401);
  }
};

export default {
  authMiddleware,
  clerkAuthMiddleware,
  optionalAuth,
  requireRole,
  requirePermission,
  requireOwnership,
  apiKeyAuth,
  userRateLimit,
  validateSession,
  extractUser,
  generateToken,
  verifyToken
};