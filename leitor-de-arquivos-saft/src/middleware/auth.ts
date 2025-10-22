import jwt from 'jsonwebtoken';
import type { Request, Response, NextFunction } from 'express';
import { config } from '../config/environment.js';
import { logger } from '../utils/logger.js';

export interface JWTPayload {
  userId: string;
  email: string;
  role: 'admin' | 'user' | 'readonly';
  companies: string[];
  iat?: number;
  exp?: number;
}

declare global {
  namespace Express {
    interface Request {
      user?: JWTPayload;
    }
  }
}

/**
 * Middleware de autenticação JWT
 * Verifica se o token é válido e adiciona o usuário ao request
 */
export const authMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({
      success: false,
      error: {
        code: 'NO_TOKEN',
        message: 'Token de autenticação não fornecido',
        statusCode: 401
      }
    });
    return;
  }
  
  const token = authHeader.split(' ')[1];
  
  if (!token) {
    res.status(401).json({
      success: false,
      error: {
        code: 'INVALID_TOKEN_FORMAT',
        message: 'Formato de token inválido',
        statusCode: 401
      }
    });
    return;
  }
  
  try {
    const decoded = jwt.verify(
      token,
      config.JWT_SECRET || 'default-secret-key'
    ) as JWTPayload;
    
    req.user = decoded;
    
    logger.debug('User authenticated', {
      userId: decoded.userId,
      role: decoded.role,
      companies: decoded.companies
    });
    
    next();
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      res.status(401).json({
        success: false,
        error: {
          code: 'TOKEN_EXPIRED',
          message: 'Token expirado. Por favor faça login novamente',
          statusCode: 401
        }
      });
      return;
    }
    
    if (error instanceof jwt.JsonWebTokenError) {
      res.status(401).json({
        success: false,
        error: {
          code: 'INVALID_TOKEN',
          message: 'Token inválido',
          statusCode: 401
        }
      });
      return;
    }
    
    logger.error('JWT verification error', { error });
    
    res.status(401).json({
      success: false,
      error: {
        code: 'AUTH_ERROR',
        message: 'Erro ao verificar autenticação',
        statusCode: 401
      }
    });
  }
};

/**
 * Middleware para verificar roles/permissões
 * Deve ser usado após authMiddleware
 */
export const requireRole = (...roles: JWTPayload['role'][]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'Autenticação necessária',
          statusCode: 401
        }
      });
      return;
    }
    
    if (!roles.includes(req.user.role)) {
      logger.warn('Insufficient permissions', {
        userId: req.user.userId,
        requiredRoles: roles,
        userRole: req.user.role
      });
      
      res.status(403).json({
        success: false,
        error: {
          code: 'FORBIDDEN',
          message: 'Permissões insuficientes para esta operação',
          statusCode: 403
        }
      });
      return;
    }
    
    next();
  };
};

/**
 * Middleware para verificar acesso à empresa
 * Verifica se o usuário tem permissão para acessar a empresa especificada
 */
export const requireCompanyAccess = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const companyCode = (req.body?.companyCode || req.query?.companyCode) as string;
  
  if (!req.user) {
    res.status(401).json({
      success: false,
      error: {
        code: 'UNAUTHORIZED',
        message: 'Autenticação necessária',
        statusCode: 401
      }
    });
    return;
  }
  
  if (!companyCode) {
    res.status(400).json({
      success: false,
      error: {
        code: 'MISSING_COMPANY',
        message: 'Código da empresa não fornecido',
        statusCode: 400
      }
    });
    return;
  }
  
  // Admin tem acesso a todas as empresas
  if (req.user.role === 'admin') {
    next();
    return;
  }
  
  // Verificar se o usuário tem acesso à empresa
  if (!req.user.companies.includes(companyCode)) {
    logger.warn('Company access denied', {
      userId: req.user.userId,
      requestedCompany: companyCode,
      userCompanies: req.user.companies
    });
    
    res.status(403).json({
      success: false,
      error: {
        code: 'COMPANY_ACCESS_DENIED',
        message: `Sem acesso à empresa: ${companyCode}`,
        statusCode: 403
      }
    });
    return;
  }
  
  next();
};

/**
 * Middleware opcional de autenticação
 * Tenta autenticar mas continua mesmo se falhar
 * Útil para endpoints que funcionam com ou sem autenticação
 */
export const optionalAuth = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    next();
    return;
  }
  
  const token = authHeader.split(' ')[1];
  
  if (!token) {
    next();
    return;
  }
  
  try {
    const decoded = jwt.verify(
      token,
      config.JWT_SECRET || 'default-secret-key'
    ) as JWTPayload;
    
    req.user = decoded;
  } catch (error) {
    // Ignorar erros de autenticação e continuar
    logger.debug('Optional auth failed', { error });
  }
  
  next();
};

/**
 * Helper para gerar token JWT
 * Usado em endpoints de login/registro
 */
export function generateToken(payload: Omit<JWTPayload, 'iat' | 'exp'>): string {
  return jwt.sign(
    payload,
    config.JWT_SECRET || 'default-secret-key',
    {
      expiresIn: config.JWT_EXPIRES_IN || '24h'
    }
  );
}

/**
 * Helper para verificar token JWT
 * Retorna o payload ou null se inválido
 */
export function verifyToken(token: string): JWTPayload | null {
  try {
    const decoded = jwt.verify(
      token,
      config.JWT_SECRET || 'default-secret-key'
    ) as JWTPayload;
    
    return decoded;
  } catch (error) {
    return null;
  }
}

