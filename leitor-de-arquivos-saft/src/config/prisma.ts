import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger.js';

// Singleton do Prisma Client
let prisma: PrismaClient;

/**
 * Obtém instância do Prisma Client (singleton)
 */
export function getPrismaClient(): PrismaClient | null {
  // Em desenvolvimento, DATABASE_URL é opcional
  if (!process.env.DATABASE_URL) {
    // Se NODE_ENV é production, exigir DATABASE_URL
    if (process.env.NODE_ENV === 'production') {
      logger.error('❌ DATABASE_URL é obrigatório em produção');
      throw new Error('DATABASE_URL environment variable is required');
    }
    // Caso contrário (development, test, ou não definido), funcionar sem banco
    logger.warn('⚠️ DATABASE_URL não configurado - autenticação e persistência desabilitadas (modo in-memory)');
    return null as any; // Retorna null mas type-safe
  }

  if (!prisma) {
    prisma = new PrismaClient({
      log: [
        { level: 'query', emit: 'event' },
        { level: 'error', emit: 'stdout' },
        { level: 'warn', emit: 'stdout' }
      ],
    });

    // Log de queries em desenvolvimento
    if (process.env.NODE_ENV === 'development') {
      prisma.$on('query' as never, (e: any) => {
        logger.debug('Prisma Query', {
          query: e.query,
          params: e.params,
          duration: `${e.duration}ms`
        });
      });
    }

    // Log de conexão
    prisma.$connect()
      .then(() => {
        logger.info('✅ Prisma conectado ao PostgreSQL (Supabase)');
      })
      .catch((error) => {
        logger.error('❌ Erro ao conectar Prisma ao PostgreSQL', error);
        if (process.env.NODE_ENV !== 'development') {
          process.exit(1);
        }
      });

    // Graceful shutdown
    process.on('beforeExit', async () => {
      await prisma.$disconnect();
      logger.info('Prisma desconectado');
    });
  }

  return prisma;
}

/**
 * Desconecta o Prisma Client
 */
export async function disconnectPrisma(): Promise<void> {
  if (prisma) {
    await prisma.$disconnect();
    logger.info('Prisma desconectado manualmente');
  }
}

/**
 * Verifica saúde da conexão do banco
 */
export async function checkDatabaseHealth(): Promise<boolean> {
  try {
    const client = getPrismaClient();
    if (!client) {
      return false; // Database não configurado
    }
    await client.$queryRaw`SELECT 1`;
    return true;
  } catch (error) {
    logger.error('Database health check failed', error);
    return false;
  }
}

// Export default para facilitar import
export default getPrismaClient;

