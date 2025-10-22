import { createClient } from '@supabase/supabase-js';
import type { SupabaseClient, User } from '@supabase/supabase-js';
import jwt from 'jsonwebtoken';
import * as bcrypt from 'bcryptjs';
import getPrismaClient from '../config/prisma.js';
import { logger } from '../utils/logger.js';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  name: string;
}

export interface AuthResponse {
  user: {
    id: string;
    email: string;
    name?: string;
    role: string;
  };
  token: string;
  expiresIn: string;
}

export class AuthService {
  private supabase: SupabaseClient;
  private prisma = getPrismaClient();

  constructor() {
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseKey) {
      logger.warn('Supabase credentials not configured. Auth will use local database only.');
    }

    this.supabase = createClient(
      supabaseUrl || 'https://placeholder.supabase.co',
      supabaseKey || 'placeholder-key'
    );
  }

  /**
   * Verifica se o Prisma está configurado
   */
  private checkPrisma(): void {
    if (!this.prisma) {
      throw new Error('Authentication requires DATABASE_URL to be configured. Please set DATABASE_URL in your .env file.');
    }
  }

  /**
   * Login com Supabase Auth (recomendado)
   */
  async loginWithSupabase(credentials: LoginCredentials): Promise<AuthResponse> {
    this.checkPrisma();
    try {
      const { data, error } = await this.supabase.auth.signInWithPassword({
        email: credentials.email,
        password: credentials.password
      });

      if (error) {
        throw new Error(`Supabase Auth error: ${error.message}`);
      }

      if (!data.user || !data.session) {
        throw new Error('Login failed');
      }

      // Buscar ou criar usuário no Prisma
      let user = await this.prisma.user.findUnique({
        where: { email: data.user.email! },
        include: {
          companyAccess: {
            include: {
              company: true
            }
          }
        }
      });

      if (!user) {
        // Criar usuário no Prisma baseado no Supabase Auth
        user = await this.prisma.user.create({
          data: {
            email: data.user.email!,
            passwordHash: '', // Não usado quando auth é via Supabase
            name: data.user.user_metadata?.name || null,
            role: 'USER',
            isActive: true
          },
          include: {
            companyAccess: {
              include: {
                company: true
              }
            }
          }
        });
      }

      // Gerar JWT local com dados do usuário
      const token = this.generateJWT(user);

      // Salvar sessão
      await this.saveSession(user.id, token, data.session.expires_at);

      // Atualizar last login
      await this.prisma.user.update({
        where: { id: user.id },
        data: { lastLogin: new Date() }
      });

      logger.info('User logged in (Supabase)', { 
        userId: user.id, 
        email: user.email 
      });

      return {
        user: {
          id: user.id,
          email: user.email,
          name: user.name || undefined,
          role: user.role
        },
        token,
        expiresIn: process.env.JWT_EXPIRES_IN || '24h'
      };

    } catch (error) {
      logger.error('Supabase login error', error);
      throw error;
    }
  }

  /**
   * Login com database local (fallback ou desenvolvimento)
   */
  async loginLocal(credentials: LoginCredentials): Promise<AuthResponse> {
    this.checkPrisma();
    try {
      // Buscar usuário
      const user = await this.prisma.user.findUnique({
        where: { email: credentials.email },
        include: {
          companyAccess: {
            include: {
              company: true
            }
          }
        }
      });

      if (!user || !user.isActive) {
        throw new Error('Credenciais inválidas');
      }

      // Verificar password
      const validPassword = await bcrypt.compare(
        credentials.password,
        user.passwordHash
      );

      if (!validPassword) {
        throw new Error('Credenciais inválidas');
      }

      // Gerar JWT
      const token = this.generateJWT(user);

      // Calcular expiração
      const expiresIn = process.env.JWT_EXPIRES_IN || '24h';
      const expiresAt = this.calculateExpiration(expiresIn);

      // Salvar sessão
      await this.saveSession(user.id, token, expiresAt.toISOString());

      // Atualizar last login
      await this.prisma.user.update({
        where: { id: user.id },
        data: { lastLogin: new Date() }
      });

      logger.info('User logged in (local)', { 
        userId: user.id, 
        email: user.email 
      });

      return {
        user: {
          id: user.id,
          email: user.email,
          name: user.name || undefined,
          role: user.role
        },
        token,
        expiresIn
      };

    } catch (error) {
      logger.error('Local login error', error);
      throw error;
    }
  }

  /**
   * Login (tenta Supabase primeiro, depois local)
   */
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    // Se Supabase configurado, usar; senão usar local
    if (process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY) {
      try {
        return await this.loginWithSupabase(credentials);
      } catch (error) {
        logger.warn('Supabase login failed, falling back to local', error);
        return await this.loginLocal(credentials);
      }
    } else {
      return await this.loginLocal(credentials);
    }
  }

  /**
   * Registrar novo usuário
   */
  async register(data: RegisterData): Promise<AuthResponse> {
    this.checkPrisma();
    try {
      // Verificar se email já existe
      const existing = await this.prisma.user.findUnique({
        where: { email: data.email }
      });

      if (existing) {
        throw new Error('Email já cadastrado');
      }

      // Criar no Supabase Auth (se configurado)
      if (process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY) {
        const { data: authData, error } = await this.supabase.auth.signUp({
          email: data.email,
          password: data.password,
          options: {
            data: {
              name: data.name
            }
          }
        });

        if (error) {
          throw new Error(`Supabase signup error: ${error.message}`);
        }

        logger.info('User created in Supabase Auth', { email: data.email });
      }

      // Hash password para DB local
      const passwordHash = await bcrypt.hash(data.password, 10);

      // Criar no Prisma
      const user = await this.prisma.user.create({
        data: {
          email: data.email,
          passwordHash,
          name: data.name,
          role: 'USER',
          isActive: true
        }
      });

      // Gerar JWT
      const token = this.generateJWT(user);

      // Salvar sessão
      const expiresIn = process.env.JWT_EXPIRES_IN || '24h';
      const expiresAt = this.calculateExpiration(expiresIn);
      await this.saveSession(user.id, token, expiresAt.toISOString());

      logger.info('User registered', { userId: user.id, email: user.email });

      return {
        user: {
          id: user.id,
          email: user.email,
          name: user.name || undefined,
          role: user.role
        },
        token,
        expiresIn
      };

    } catch (error) {
      logger.error('Registration error', error);
      throw error;
    }
  }

  /**
   * Logout
   */
  async logout(token: string): Promise<void> {
    this.checkPrisma();
    try {
      // Remover sessão do Prisma
      await this.prisma.userSession.deleteMany({
        where: { token }
      });

      // Logout do Supabase (se configurado)
      if (process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY) {
        await this.supabase.auth.signOut();
      }

      logger.info('User logged out');
    } catch (error) {
      logger.error('Logout error', error);
      throw error;
    }
  }

  /**
   * Verificar token JWT
   */
  verifyToken(token: string): any {
    try {
      const jwtSecret = process.env.JWT_SECRET;
      if (!jwtSecret) {
        throw new Error('JWT_SECRET not configured');
      }

      return jwt.verify(token, jwtSecret);
    } catch (error) {
      logger.error('Token verification failed', error);
      throw new Error('Token inválido ou expirado');
    }
  }

  /**
   * Obter usuário por token
   */
  async getUserByToken(token: string): Promise<any> {
    this.checkPrisma();
    try {
      // Verificar JWT
      const decoded = this.verifyToken(token);

      // Verificar se sessão existe no DB
      const session = await this.prisma.userSession.findUnique({
        where: { token },
        include: {
          user: {
            include: {
              companyAccess: {
                include: {
                  company: true
                }
              }
            }
          }
        }
      });

      if (!session || session.expiresAt < new Date()) {
        throw new Error('Sessão expirada');
      }

      return session.user;
    } catch (error) {
      logger.error('Get user by token error', error);
      throw error;
    }
  }

  /**
   * Verificar permissão de acesso à empresa
   */
  async checkCompanyAccess(userId: string, companyId: string): Promise<boolean> {
    this.checkPrisma();
    try {
      const access = await this.prisma.companyUser.findUnique({
        where: {
          userId_companyId: {
            userId,
            companyId
          }
        }
      });

      return !!access;
    } catch (error) {
      logger.error('Check company access error', error);
      return false;
    }
  }

  /**
   * Gerar JWT
   */
  private generateJWT(user: any): string {
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      throw new Error('JWT_SECRET not configured');
    }

    const expiresIn = process.env.JWT_EXPIRES_IN || '24h';

    return jwt.sign(
      {
        userId: user.id,
        email: user.email,
        role: user.role,
        companies: user.companyAccess?.map((ca: any) => ({
          id: ca.company.id,
          code: ca.company.code,
          role: ca.role
        })) || []
      },
      jwtSecret,
      { expiresIn }
    );
  }

  /**
   * Salvar sessão no DB
   */
  private async saveSession(
    userId: string,
    token: string,
    expiresAt: string
  ): Promise<void> {
    await this.prisma.userSession.create({
      data: {
        userId,
        token,
        expiresAt: new Date(expiresAt),
        ipAddress: null,
        userAgent: null
      }
    });
  }

  /**
   * Calcular data de expiração
   */
  private calculateExpiration(expiresIn: string): Date {
    const now = new Date();
    const match = expiresIn.match(/^(\d+)([smhd])$/);

    if (!match) {
      // Default 24 horas
      return new Date(now.getTime() + 24 * 60 * 60 * 1000);
    }

    const value = parseInt(match[1]);
    const unit = match[2];

    switch (unit) {
      case 's':
        return new Date(now.getTime() + value * 1000);
      case 'm':
        return new Date(now.getTime() + value * 60 * 1000);
      case 'h':
        return new Date(now.getTime() + value * 60 * 60 * 1000);
      case 'd':
        return new Date(now.getTime() + value * 24 * 60 * 60 * 1000);
      default:
        return new Date(now.getTime() + 24 * 60 * 60 * 1000);
    }
  }
}

// Export singleton
export const authService = new AuthService();

