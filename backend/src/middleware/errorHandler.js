import { logger } from '../utils/logger.js';
import { config } from '../config/index.js';

export class AppError extends Error {
  constructor(message, statusCode, isOperational = true) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    
    Error.captureStackTrace(this, this.constructor);
  }
}

// Development error handler - sends detailed error info
const sendErrorDev = (err, req, res) => {
  logger.error('❌ Development Error:', {
    error: err.message,
    stack: err.stack,
    url: req.originalUrl,
    method: req.method,
    ip: req.ip,
    userAgent: req.get('User-Agent')
  });

  res.status(err.statusCode || 500).json({
    success: false,
    error: err.message,
    message: err.message,
    stack: err.stack,
    statusCode: err.statusCode,
    path: req.originalUrl,
    timestamp: new Date().toISOString(),
    requestId: req.headers['x-request-id'] || 'unknown'
  });
};

// Production error handler - sends limited error info
const sendErrorProd = (err, req, res) => {
  // Log the error for monitoring
  logger.error('❌ Production Error:', {
    error: err.message,
    statusCode: err.statusCode,
    url: req.originalUrl,
    method: req.method,
    ip: req.ip,
    userId: req.user?.id
  });

  // Operational errors - safe to show to client
  if (err.isOperational) {
    return res.status(err.statusCode).json({
      success: false,
      status: err.status,
      message: err.message,
      statusCode: err.statusCode,
      timestamp: new Date().toISOString()
    });
  }

  // Programming errors - don't leak details to client
  res.status(500).json({
    success: false,
    status: 'error',
    message: 'Something went wrong!',
    statusCode: 500,
    timestamp: new Date().toISOString()
  });
};

// Handle specific error types
const handleCastErrorDB = (err) => {
  const message = `Invalid ${err.path}: ${err.value}`;
  return new AppError(message, 400);
};

const handleDuplicateFieldsDB = (err) => {
  const value = err.errmsg.match(/(["'])(\\?.)*?\1/)[0];
  const message = `Duplicate field value: ${value}. Please use another value!`;
  return new AppError(message, 400);
};

const handleValidationErrorDB = (err) => {
  const errors = Object.values(err.errors).map(el => el.message);
  const message = `Invalid input data. ${errors.join('. ')}`;
  return new AppError(message, 400);
};

const handleJWTError = () => new AppError('Invalid token. Please log in again!', 401);

const handleJWTExpiredError = () => new AppError('Your token has expired! Please log in again.', 401);

const handleMongooseValidationError = (err) => {
  const errors = Object.values(err.errors).map(error => error.message);
  return new AppError(`Validation Error: ${errors.join(', ')}`, 400);
};

const handleMongoError = (err) => {
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    const value = err.keyValue[field];
    return new AppError(`${field} '${value}' already exists`, 409);
  }
  return new AppError('Database error occurred', 500);
};

export const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;
  error.statusCode = err.statusCode || 500;

  // Log error for debugging
  if (config.logging.level === 'debug') {
    console.error('Error details:', {
      name: err.name,
      message: err.message,
      code: err.code,
      statusCode: err.statusCode
    });
  }

  // Handle specific error types
  if (err.name === 'CastError') error = handleCastErrorDB(error);
  if (err.code === 11000) error = handleDuplicateFieldsDB(error);
  if (err.name === 'ValidationError') error = handleValidationErrorDB(error);
  if (err.name === 'JsonWebTokenError') error = handleJWTError();
  if (err.name === 'TokenExpiredError') error = handleJWTExpiredError();
  if (err.name === 'MongooseError') error = handleMongooseValidationError(error);
  if (err.name === 'MongoError') error = handleMongoError(error);

  // Handle different environments
  if (config.nodeEnv === 'development') {
    sendErrorDev(error, req, res);
  } else {
    sendErrorProd(error, req, res);
  }
};

// Async error handler wrapper
export const catchAsync = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

// Not found middleware
export const notFound = (req, res, next) => {
  const err = new AppError(`Not found: ${req.originalUrl}`, 404);
  next(err);
};

// Validation error handler
export const validationError = (errors) => {
  const message = errors.array().map(error => `${error.path}: ${error.msg}`).join(', ');
  return new AppError(`Validation Error: ${message}`, 400);
};

// Rate limit error handler
export const rateLimitError = () => {
  return new AppError('Too many requests from this IP, please try again later.', 429);
};

// Database connection error handler
export const databaseError = (message = 'Database connection error') => {
  return new AppError(message, 503);
};

// Authentication error helpers
export const authErrors = {
  invalidCredentials: () => new AppError('Invalid email or password', 401),
  tokenMissing: () => new AppError('Access token is required', 401),
  tokenInvalid: () => new AppError('Invalid access token', 401),
  tokenExpired: () => new AppError('Access token has expired', 401),
  insufficientPermissions: () => new AppError('Insufficient permissions', 403),
  accountDisabled: () => new AppError('Account has been disabled', 403),
  emailNotVerified: () => new AppError('Email address not verified', 403)
};

// Cloud service error handlers
export const cloudErrors = {
  serviceUnavailable: (service) => new AppError(`${service} service is currently unavailable`, 503),
  invalidCredentials: (provider) => new AppError(`Invalid ${provider} credentials`, 401),
  quotaExceeded: (provider) => new AppError(`${provider} quota exceeded`, 429),
  resourceNotFound: (resource) => new AppError(`${resource} not found`, 404),
  operationFailed: (operation) => new AppError(`${operation} failed`, 500)
};

// Export common error types
export const errorTypes = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  AUTHENTICATION_ERROR: 'AUTHENTICATION_ERROR',
  AUTHORIZATION_ERROR: 'AUTHORIZATION_ERROR',
  NOT_FOUND_ERROR: 'NOT_FOUND_ERROR',
  CONFLICT_ERROR: 'CONFLICT_ERROR',
  RATE_LIMIT_ERROR: 'RATE_LIMIT_ERROR',
  DATABASE_ERROR: 'DATABASE_ERROR',
  EXTERNAL_SERVICE_ERROR: 'EXTERNAL_SERVICE_ERROR',
  INTERNAL_SERVER_ERROR: 'INTERNAL_SERVER_ERROR'
};

export default {
  errorHandler,
  catchAsync,
  notFound,
  AppError,
  validationError,
  rateLimitError,
  databaseError,
  authErrors,
  cloudErrors,
  errorTypes
};