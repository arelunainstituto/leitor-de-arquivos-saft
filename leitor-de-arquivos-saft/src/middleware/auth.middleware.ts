import type { Request, Response, NextFunction } from 'express';
import { authService } from '../services/auth.service.js';
import { logger } from '../utils/logger.js';

// Extend Express Request para incluir user
declare global {
  namespace Express {
    interface Request {
      user?: any;
      token?: string;
    }
  }
}

/**
 * Middleware de autenticação
 * Verifica JWT no header Authorization
 */
export async function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    // Extrair token do header
    const authHeader = req.headers.authorization;

    if (!authHeader) {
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

    // Formato esperado: "Bearer <token>"
    const parts = authHeader.split(' ');

    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      res.status(401).json({
        success: false,
        error: {
          code: 'INVALID_TOKEN_FORMAT',
          message: 'Formato de token inválido. Use: Bearer <token>',
          statusCode: 401
        }
      });
      return;
    }

    const token = parts[1];

    // Verificar token e obter usuário
    try {
      const user = await authService.getUserByToken(token);

      if (!user || !user.isActive) {
        res.status(401).json({
          success: false,
          error: {
            code: 'USER_INACTIVE',
            message: 'Usuário inativo',
            statusCode: 401
          }
        });
        return;
      }

      // Adicionar user e token ao request
      req.user = user;
      req.token = token;

      logger.debug('User authenticated', { userId: user.id, email: user.email });

      next();
    } catch (error) {
      res.status(401).json({
        success: false,
        error: {
          code: 'INVALID_TOKEN',
          message: 'Token inválido ou expirado',
          statusCode: 401
        }
      });
      return;
    }

  } catch (error) {
    logger.error('Auth middleware error', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'AUTH_ERROR',
        message: 'Erro ao verificar autenticação',
        statusCode: 500
      }
    });
  }
}

/**
 * Middleware de autenticação opcional
 * Não retorna erro se não autenticado
 */
export async function optionalAuthMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      next();
      return;
    }

    const parts = authHeader.split(' ');
    if (parts.length === 2 && parts[0] === 'Bearer') {
      const token = parts[1];

      try {
        const user = await authService.getUserByToken(token);
        if (user && user.isActive) {
          req.user = user;
          req.token = token;
        }
      } catch (error) {
        // Ignora erro em autenticação opcional
        logger.debug('Optional auth failed, continuing without user');
      }
    }

    next();
  } catch (error) {
    // Ignora erro em autenticação opcional
    next();
  }
}

/**
 * Middleware para verificar role específica
 */
export function requireRole(...roles: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: {
          code: 'NOT_AUTHENTICATED',
          message: 'Autenticação necessária',
          statusCode: 401
        }
      });
      return;
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        error: {
          code: 'FORBIDDEN',
          message: 'Permissão insuficiente',
          statusCode: 403,
          requiredRoles: roles,
          userRole: req.user.role
        }
      });
      return;
    }

    next();
  };
}

/**
 * Middleware para verificar acesso à empresa
 */
export function requireCompanyAccess(companyIdParam: string = 'companyId') {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: {
            code: 'NOT_AUTHENTICATED',
            message: 'Autenticação necessária',
            statusCode: 401
          }
        });
        return;
      }

      // Admin tem acesso a tudo
      if (req.user.role === 'ADMIN') {
        next();
        return;
      }

      // Obter companyId do request
      const companyId = req.params[companyIdParam] || req.body[companyIdParam] || req.query[companyIdParam];

      if (!companyId) {
        res.status(400).json({
          success: false,
          error: {
            code: 'COMPANY_ID_REQUIRED',
            message: 'ID da empresa necessário',
            statusCode: 400
          }
        });
        return;
      }

      // Verificar acesso
      const hasAccess = await authService.checkCompanyAccess(req.user.id, companyId as string);

      if (!hasAccess) {
        res.status(403).json({
          success: false,
          error: {
            code: 'NO_COMPANY_ACCESS',
            message: 'Sem permissão para acessar esta empresa',
            statusCode: 403
          }
        });
        return;
      }

      next();
    } catch (error) {
      logger.error('Company access check error', error);
      res.status(500).json({
        success: false,
        error: {
          code: 'ACCESS_CHECK_ERROR',
          message: 'Erro ao verificar permissão',
          statusCode: 500
        }
      });
    }
  };
}

/**
 * Middleware para verificar permissões específicas
 */
export function requirePermissions(permissions: {
  canUpload?: boolean;
  canExport?: boolean;
  canDelete?: boolean;
}) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: {
            code: 'NOT_AUTHENTICATED',
            message: 'Autenticação necessária',
            statusCode: 401
          }
        });
        return;
      }

      // Admin tem todas as permissões
      if (req.user.role === 'ADMIN') {
        next();
        return;
      }

      // Verificar permissões específicas
      const userPermissions = req.user.companyAccess || [];

      const hasPermissions = userPermissions.some((access: any) => {
        if (permissions.canUpload && !access.canUpload) return false;
        if (permissions.canExport && !access.canExport) return false;
        if (permissions.canDelete && !access.canDelete) return false;
        return true;
      });

      if (!hasPermissions) {
        res.status(403).json({
          success: false,
          error: {
            code: 'INSUFFICIENT_PERMISSIONS',
            message: 'Permissões insuficientes',
            statusCode: 403,
            required: permissions
          }
        });
        return;
      }

      next();
    } catch (error) {
      logger.error('Permission check error', error);
      res.status(500).json({
        success: false,
        error: {
          code: 'PERMISSION_CHECK_ERROR',
          message: 'Erro ao verificar permissões',
          statusCode: 500
        }
      });
    }
  };
}

