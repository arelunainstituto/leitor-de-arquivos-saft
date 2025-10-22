import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer } from 'http';
import { config } from './config/environment.js';
import { logger } from './utils/logger.js';
import { saftRoutes } from './routes/saft.js';
import { vatRoutes } from './routes/vat.js';
import authRoutes from './routes/auth.js';
import { errorHandler } from './middleware/error-handler.js';
import { setupCronJobs } from './services/cron-service.js';
import { checkDatabaseHealth } from './config/prisma.js';
// import { apiLimiter } from './middleware/rate-limit.js';
// import { optionalAuth } from './middleware/auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = createServer(app);

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "cdn.jsdelivr.net", "cdnjs.cloudflare.com"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      scriptSrcAttr: ["'unsafe-inline'", "'unsafe-hashes'"],
      imgSrc: ["'self'", "data:", "https:"],
      fontSrc: ["'self'", "cdnjs.cloudflare.com"]
    }
  },
  crossOriginEmbedderPolicy: false
}));

app.use(cors({
  origin: config.CORS_ORIGINS,
  credentials: true
}));

// Logging
app.use(morgan('combined', {
  stream: { write: (message: string) => logger.info(message.trim()) }
}));

// Body parsing
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Serve static files
app.use(express.static(path.join(__dirname, '../public')));

// Public health check
app.get('/health', async (req, res) => {
  const dbHealthy = await checkDatabaseHealth();
  
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    services: {
      api: 'healthy',
      database: dbHealthy ? 'healthy' : 'unhealthy'
    }
  });
});

// Authentication Routes (público)
app.use('/api/auth', authRoutes);

// API Routes (abertos para desenvolvimento - TODO: adicionar auth em produção)
app.use('/api/saft', saftRoutes);
app.use('/api/vat', vatRoutes);

// Serve frontend
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// Error handling
app.use(errorHandler);

// 404 handler - deve vir após o errorHandler
app.use((req, res) => {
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
});

// Start server on alternative port
const PORT = process.env['PORT'] || 3004; // Nova porta para evitar conflito

server.listen(PORT, () => {
  logger.info(`🚀 SAF-T Import Server running on http://localhost:${PORT}`);
  logger.info(`📊 Health check: http://localhost:${PORT}/health`);
  logger.info(`📁 SAF-T Upload: http://localhost:${PORT}/api/saft/upload`);
  logger.info(`💰 VAT Reports: http://localhost:${PORT}/api/vat/consolidated/2024`);
  
  // Setup cron jobs
  setupCronJobs();
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  server.close(() => {
    logger.info('Process terminated');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully');
  server.close(() => {
    logger.info('Process terminated');
    process.exit(0);
  });
});

export { app, server };