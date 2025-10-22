import { Router } from 'express';
import type { Request, Response } from 'express';
import { authService } from '../services/auth.service.js';
import { authMiddleware } from '../middleware/auth.middleware.js';
import { logger } from '../utils/logger.js';

const router = Router();

/**
 * POST /api/auth/register
 * Registrar novo usuário
 */
router.post('/register', async (req: Request, res: Response) => {
  try {
    const { email, password, name } = req.body;

    // Validação
    if (!email || !password || !name) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_FIELDS',
          message: 'Email, password e name são obrigatórios',
          statusCode: 400
        }
      });
    }

    // Validar email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_EMAIL',
          message: 'Email inválido',
          statusCode: 400
        }
      });
    }

    // Validar password (mínimo 6 caracteres)
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'WEAK_PASSWORD',
          message: 'Password deve ter no mínimo 6 caracteres',
          statusCode: 400
        }
      });
    }

    // Registrar
    const result = await authService.register({
      email,
      password,
      name
    });

    return res.status(201).json({
      success: true,
      message: 'Usuário registrado com sucesso',
      data: result
    });

  } catch (error) {
    logger.error('Registration error', error);

    const errorMessage = error instanceof Error ? error.message : 'Erro ao registrar usuário';

    return res.status(400).json({
      success: false,
      error: {
        code: 'REGISTRATION_ERROR',
        message: errorMessage,
        statusCode: 400
      }
    });
  }
});

/**
 * POST /api/auth/login
 * Fazer login
 */
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    // Validação
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_CREDENTIALS',
          message: 'Email e password são obrigatórios',
          statusCode: 400
        }
      });
    }

    // Login
    const result = await authService.login({
      email,
      password
    });

    // Log IP e user agent
    logger.info('User logged in', {
      userId: result.user.id,
      email: result.user.email,
      ip: req.ip,
      userAgent: req.get('user-agent')
    });

    return res.json({
      success: true,
      message: 'Login realizado com sucesso',
      data: result
    });

  } catch (error) {
    logger.error('Login error', error);

    return res.status(401).json({
      success: false,
      error: {
        code: 'LOGIN_ERROR',
        message: 'Credenciais inválidas',
        statusCode: 401
      }
    });
  }
});

/**
 * POST /api/auth/logout
 * Fazer logout
 */
router.post('/logout', authMiddleware, async (req: Request, res: Response) => {
  try {
    const token = req.token;

    if (!token) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'NO_TOKEN',
          message: 'Token não fornecido',
          statusCode: 400
        }
      });
    }

    await authService.logout(token);

    logger.info('User logged out', {
      userId: req.user?.id,
      email: req.user?.email
    });

    return res.json({
      success: true,
      message: 'Logout realizado com sucesso'
    });

  } catch (error) {
    logger.error('Logout error', error);

    return res.status(500).json({
      success: false,
      error: {
        code: 'LOGOUT_ERROR',
        message: 'Erro ao fazer logout',
        statusCode: 500
      }
    });
  }
});

/**
 * GET /api/auth/me
 * Obter informações do usuário autenticado
 */
router.get('/me', authMiddleware, async (req: Request, res: Response) => {
  try {
    const user = req.user;

    return res.json({
      success: true,
      data: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        isActive: user.isActive,
        lastLogin: user.lastLogin,
        companies: user.companyAccess?.map((ca: any) => ({
          id: ca.company.id,
          code: ca.company.code,
          name: ca.company.name,
          role: ca.role,
          permissions: {
            canUpload: ca.canUpload,
            canExport: ca.canExport,
            canDelete: ca.canDelete
          }
        })) || []
      }
    });

  } catch (error) {
    logger.error('Get user error', error);

    return res.status(500).json({
      success: false,
      error: {
        code: 'GET_USER_ERROR',
        message: 'Erro ao obter informações do usuário',
        statusCode: 500
      }
    });
  }
});

/**
 * POST /api/auth/refresh
 * Renovar token
 */
router.post('/refresh', authMiddleware, async (req: Request, res: Response) => {
  try {
    const user = req.user;

    // Gerar novo token
    const newToken = (authService as any).generateJWT(user);

    // Remover sessão antiga
    if (req.token) {
      await authService.logout(req.token);
    }

    // Salvar nova sessão
    const expiresIn = process.env.JWT_EXPIRES_IN || '24h';
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24h

    await (authService as any).saveSession(user.id, newToken, expiresAt.toISOString());

    return res.json({
      success: true,
      message: 'Token renovado com sucesso',
      data: {
        token: newToken,
        expiresIn
      }
    });

  } catch (error) {
    logger.error('Token refresh error', error);

    return res.status(500).json({
      success: false,
      error: {
        code: 'REFRESH_ERROR',
        message: 'Erro ao renovar token',
        statusCode: 500
      }
    });
  }
});

/**
 * GET /api/auth/validate
 * Validar token (sem middleware para evitar recursão)
 */
router.get('/validate', async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.json({
        success: false,
        valid: false,
        message: 'Token não fornecido'
      });
    }

    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      return res.json({
        success: false,
        valid: false,
        message: 'Formato de token inválido'
      });
    }

    const token = parts[1];

    try {
      const user = await authService.getUserByToken(token);

      return res.json({
        success: true,
        valid: true,
        user: {
          id: user.id,
          email: user.email,
          role: user.role
        }
      });

    } catch (error) {
      return res.json({
        success: false,
        valid: false,
        message: 'Token inválido ou expirado'
      });
    }

  } catch (error) {
    logger.error('Token validation error', error);

    return res.status(500).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Erro ao validar token',
        statusCode: 500
      }
    });
  }
});

export default router;

