import type { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger.js';
import { config } from '../config/environment.js';

export interface AppError extends Error {
  statusCode?: number;
  isOperational?: boolean;
  code?: string;
}

export class SAFTError extends Error implements AppError {
  statusCode: number;
  isOperational: boolean;
  code: string;

  constructor(message: string, statusCode: number = 500, code: string = 'SAFT_ERROR') {
    super(message);
    this.name = 'SAFTError';
    this.statusCode = statusCode;
    this.isOperational = true;
    this.code = code;

    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends SAFTError {
  constructor(message: string, details?: any) {
    super(message, 400, 'VALIDATION_ERROR');
    this.name = 'ValidationError';
    if (details) {
      (this as any).details = details;
    }
  }
}

export class ParseError extends SAFTError {
  constructor(message: string, line?: number, column?: number) {
    super(message, 422, 'PARSE_ERROR');
    this.name = 'ParseError';
    if (line !== undefined) (this as any).line = line;
    if (column !== undefined) (this as any).column = column;
  }
}

export class FileError extends SAFTError {
  constructor(message: string, filename?: string) {
    super(message, 400, 'FILE_ERROR');
    this.name = 'FileError';
    if (filename) (this as any).filename = filename;
  }
}

export class DatabaseError extends SAFTError {
  constructor(message: string, operation?: string) {
    super(message, 500, 'DATABASE_ERROR');
    this.name = 'DatabaseError';
    if (operation) (this as any).operation = operation;
  }
}

export const errorHandler = (
  error: AppError,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // Set default error values
  let statusCode = error.statusCode || 500;
  let message = error.message || 'Internal Server Error';
  let code = error.code || 'INTERNAL_ERROR';

  // Log error
  logger.error('Request Error', {
    error: message,
    statusCode,
    code,
    stack: error.stack,
    url: req.originalUrl,
    method: req.method,
    ip: req.ip,
    userAgent: req.get('User-Agent')
  });

  // Handle specific error types
  if (error.name === 'ValidationError') {
    statusCode = 400;
    code = 'VALIDATION_ERROR';
  } else if (error.name === 'CastError') {
    statusCode = 400;
    code = 'INVALID_ID';
    message = 'Invalid ID format';
  } else if (error.name === 'MulterError') {
    statusCode = 400;
    code = 'FILE_UPLOAD_ERROR';
    if (error.message.includes('File too large')) {
      message = 'File size exceeds maximum limit (25MB)';
    }
  }

  // Prepare error response
  const errorResponse: any = {
    success: false,
    error: {
      code,
      message,
      statusCode
    },
    timestamp: new Date().toISOString(),
    path: req.originalUrl,
    method: req.method
  };

  // Add additional error details in development
  if (config.NODE_ENV === 'development') {
    errorResponse.error.stack = error.stack;
    if ((error as any).details) {
      errorResponse.error.details = (error as any).details;
    }
    if ((error as any).line) {
      errorResponse.error.line = (error as any).line;
    }
    if ((error as any).column) {
      errorResponse.error.column = (error as any).column;
    }
  }

  res.status(statusCode).json(errorResponse);
};

// Async error wrapper
export const asyncHandler = (fn: Function) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

// 404 handler
export const notFoundHandler = (req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: `Route ${req.originalUrl} not found`,
      statusCode: 404
    },
    timestamp: new Date().toISOString(),
    path: req.originalUrl,
    method: req.method
  });
};