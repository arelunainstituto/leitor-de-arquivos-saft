import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

@Injectable()
export class SupabaseService implements OnModuleInit {
  private readonly logger = new Logger(SupabaseService.name);
  private client: SupabaseClient;

  constructor(private readonly config: ConfigService) {
    const supabaseUrl = this.config.get<string>('SUPABASE_URL');
    const supabaseKey = this.config.get<string>('SUPABASE_SERVICE_ROLE_KEY');

    if (!supabaseUrl || !supabaseKey) {
      throw new Error('SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY devem estar configurados no .env');
    }

    this.client = createClient(supabaseUrl, supabaseKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });

    this.logger.log('✅ SupabaseService inicializado');
  }

  async onModuleInit() {
    try {
      // Testar conexão listando tabelas
      const { data, error } = await this.client
        .from('categories')
        .select('count')
        .limit(1);

      if (error && !error.message.includes('does not exist')) {
        throw error;
      }

      this.logger.log('✅ Conectado ao Supabase com sucesso');
    } catch (error) {
      this.logger.error('❌ Erro ao conectar ao Supabase:', error.message);
      // Não lançar erro para não impedir o start da aplicação
    }
  }

  /**
   * Retorna o cliente Supabase para uso direto
   */
  getClient(): SupabaseClient {
    return this.client;
  }

  /**
   * Health check do Supabase
   */
  async healthCheck(): Promise<boolean> {
    try {
      const { error } = await this.client
        .from('categories')
        .select('count')
        .limit(1);

      return !error;
    } catch (error) {
      this.logger.error('Health check failed', error);
      return false;
    }
  }

  /**
   * Executar query SQL customizada
   */
  async query<T = any>(sql: string): Promise<{ data: T[] | null; error: any }> {
    try {
      const { data, error } = await this.client.rpc('exec_sql', { query: sql });
      return { data, error };
    } catch (error) {
      return { data: null, error };
    }
  }

  // ==========================================
  // MÉTODOS HELPER PARA TABELAS PRINCIPAIS
  // ==========================================

  /**
   * Users
   */
  get users() {
    return this.client.from('users');
  }

  /**
   * User Sessions
   */
  get userSessions() {
    return this.client.from('user_sessions');
  }

  /**
   * Revolut Tokens
   */
  get revolutTokens() {
    return this.client.from('revolut_tokens');
  }

  /**
   * Accounts
   */
  get accounts() {
    return this.client.from('accounts');
  }

  /**
   * Transactions
   */
  get transactions() {
    return this.client.from('transactions');
  }

  /**
   * Categories
   */
  get categories() {
    return this.client.from('categories');
  }

  /**
   * Counterparties
   */
  get counterparties() {
    return this.client.from('counterparties');
  }

  /**
   * Payment Rules
   */
  get paymentRules() {
    return this.client.from('payment_rules');
  }

  /**
   * Payments
   */
  get payments() {
    return this.client.from('payments');
  }

  /**
   * Webhooks
   */
  get webhooks() {
    return this.client.from('webhooks');
  }

  /**
   * Webhook Logs
   */
  get webhookLogs() {
    return this.client.from('webhook_logs');
  }

  /**
   * Audit Logs
   */
  get auditLogs() {
    return this.client.from('audit_logs');
  }
}

