import { Controller, Get } from '@nestjs/common';
import { SupabaseService } from './supabase/supabase.service';
import { Public } from './auth/decorators/public.decorator';

@Controller()
export class AppController {
  constructor(private readonly supabase: SupabaseService) {}

  @Public()
  @Get('health')
  getHealth(): string {
    return 'ok';
  }

  @Public()
  @Get('health/database')
  async getDatabaseHealth() {
    const isHealthy = await this.supabase.healthCheck();

    return {
      status: isHealthy ? 'healthy' : 'unhealthy',
      database: isHealthy ? 'connected' : 'disconnected',
      timestamp: new Date().toISOString(),
    };
  }

  @Public()
  @Get('health/detailed')
  async getDetailedHealth() {
    const isDatabaseHealthy = await this.supabase.healthCheck();

    // Estatísticas básicas da base de dados
    let stats: any = null;
    if (isDatabaseHealthy) {
      try {
        const [usersResult, accountsResult, transactionsResult, categoriesResult] = await Promise.all([
          this.supabase.users.select('*', { count: 'exact', head: true }),
          this.supabase.accounts.select('*', { count: 'exact', head: true }),
          this.supabase.transactions.select('*', { count: 'exact', head: true }),
          this.supabase.categories.select('*', { count: 'exact', head: true }),
        ]);

        stats = {
          users: usersResult.count || 0,
          accounts: accountsResult.count || 0,
          transactions: transactionsResult.count || 0,
          categories: categoriesResult.count || 0,
        };
      } catch (error) {
        stats = { error: 'Failed to fetch stats' };
      }
    }

    return {
      status: isDatabaseHealthy ? 'healthy' : 'unhealthy',
      checks: {
        api: 'ok',
        database: isDatabaseHealthy ? 'connected' : 'disconnected',
      },
      stats,
      environment: process.env.NODE_ENV || 'development',
      timestamp: new Date().toISOString(),
      version: '2.0.0',
    };
  }
}
