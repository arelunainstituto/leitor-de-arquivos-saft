import winston from 'winston';
import { config } from '../config/environment.js';

// Custom log format
const logFormat = winston.format.combine(
  winston.format.timestamp({
    format: 'YYYY-MM-DD HH:mm:ss'
  }),
  winston.format.errors({ stack: true }),
  winston.format.json(),
  winston.format.printf(({ timestamp, level, message, stack, ...meta }) => {
    let log = `${timestamp} [${level.toUpperCase()}]: ${message}`;
    
    if (Object.keys(meta).length > 0) {
      log += ` ${JSON.stringify(meta)}`;
    }
    
    if (stack) {
      log += `\n${stack}`;
    }
    
    return log;
  })
);

// Create logger instance
export const logger = winston.createLogger({
  level: config.LOG_LEVEL,
  format: logFormat,
  defaultMeta: { service: 'saft-import' },
  transports: [
    // Console transport
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        logFormat
      )
    }),
    
    // File transport for errors
    new winston.transports.File({
      filename: 'logs/error.log',
      level: 'error',
      maxsize: 5242880, // 5MB
      maxFiles: 5
    }),
    
    // File transport for all logs
    new winston.transports.File({
      filename: 'logs/combined.log',
      maxsize: 5242880, // 5MB
      maxFiles: 5
    })
  ]
});

// Create logs directory if it doesn't exist
import { mkdirSync } from 'fs';
try {
  mkdirSync('logs', { recursive: true });
} catch (error) {
  // Directory already exists or permission error
}

// Add request logging helper
export const logRequest = (req: any, res: any, next: any) => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.info('HTTP Request', {
      method: req.method,
      url: req.originalUrl,
      status: res.statusCode,
      duration: `${duration}ms`,
      userAgent: req.get('User-Agent'),
      ip: req.ip
    });
  });
  
  next();
};

// SAF-T specific logging helpers
export const logSAFTImport = {
  start: (filename: string, companyCode: string, periodLabel: string) => {
    logger.info('SAF-T Import Started', {
      filename,
      companyCode,
      periodLabel,
      timestamp: new Date().toISOString()
    });
  },
  
  progress: (filename: string, stage: string, progress?: number) => {
    logger.info('SAF-T Import Progress', {
      filename,
      stage,
      progress: progress ? `${progress}%` : undefined
    });
  },
  
  success: (filename: string, stats: any) => {
    logger.info('SAF-T Import Completed', {
      filename,
      ...stats,
      timestamp: new Date().toISOString()
    });
  },
  
  error: (filename: string, error: Error, stage?: string) => {
    logger.error('SAF-T Import Failed', {
      filename,
      stage,
      error: error.message,
      stack: error.stack,
      timestamp: new Date().toISOString()
    });
  },
  
  warning: (filename: string, message: string, details?: any) => {
    logger.warn('SAF-T Import Warning', {
      filename,
      message,
      ...details,
      timestamp: new Date().toISOString()
    });
  }
};