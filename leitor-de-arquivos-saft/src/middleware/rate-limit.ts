import rateLimit from 'express-rate-limit';
import { config } from '../config/environment.js';

/**
 * Rate limiter geral para a API
 * 100 requisições por 15 minutos
 */
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100, // 100 requests por janela
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Muitas requisições deste IP. Por favor aguarde e tente novamente.',
      statusCode: 429
    }
  },
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  skipSuccessfulRequests: false,
  skipFailedRequests: false
});

/**
 * Rate limiter específico para upload de arquivos
 * 10 uploads por hora
 */
export const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hora
  max: 10, // 10 uploads por hora
  message: {
    success: false,
    error: {
      code: 'UPLOAD_LIMIT_EXCEEDED',
      message: 'Limite de uploads excedido. Por favor aguarde 1 hora.',
      statusCode: 429
    }
  },
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: false
});

/**
 * Rate limiter agressivo para autenticação
 * Previne ataques de força bruta
 * 5 tentativas por 15 minutos
 */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 5, // 5 tentativas
  message: {
    success: false,
    error: {
      code: 'AUTH_LIMIT_EXCEEDED',
      message: 'Muitas tentativas de autenticação. Conta temporariamente bloqueada.',
      statusCode: 429
    }
  },
  skipSuccessfulRequests: true, // Não contar requisições bem-sucedidas
  standardHeaders: true,
  legacyHeaders: false
});

/**
 * Rate limiter para operações de leitura
 * Mais permissivo que o limiter geral
 * 200 requisições por 15 minutos
 */
export const readLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 200, // 200 requests por janela
  message: {
    success: false,
    error: {
      code: 'READ_LIMIT_EXCEEDED',
      message: 'Muitas requisições de leitura. Por favor aguarde.',
      statusCode: 429
    }
  },
  standardHeaders: true,
  legacyHeaders: false
});

/**
 * Rate limiter para operações de escrita
 * Mais restritivo
 * 50 requisições por 15 minutos
 */
export const writeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 50, // 50 requests por janela
  message: {
    success: false,
    error: {
      code: 'WRITE_LIMIT_EXCEEDED',
      message: 'Muitas operações de escrita. Por favor aguarde.',
      statusCode: 429
    }
  },
  standardHeaders: true,
  legacyHeaders: false
});

/**
 * Rate limiter customizado baseado em IP ou usuário
 */
export const createCustomLimiter = (options: {
  windowMs: number;
  max: number;
  message?: string;
  skipSuccessful?: boolean;
}) => {
  return rateLimit({
    windowMs: options.windowMs,
    max: options.max,
    message: {
      success: false,
      error: {
        code: 'CUSTOM_LIMIT_EXCEEDED',
        message: options.message || 'Limite de requisições excedido',
        statusCode: 429
      }
    },
    skipSuccessfulRequests: options.skipSuccessful || false,
    standardHeaders: true,
    legacyHeaders: false
  });
};

