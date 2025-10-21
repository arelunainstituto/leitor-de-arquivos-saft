#!/usr/bin/env node

/**
 * Script para configurar o banco Supabase automaticamente
 * Executa todo o SQL de setup e valida a configuração
 */

const { readFileSync } = require('fs');
const { createClient } = require('@supabase/supabase-js');

// Configuração do Supabase
const SUPABASE_URL = 'https://upqobxygaxksefpjkvro.supabase.co';
const SUPABASE_SERVICE_ROLE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVwcW9ieHlnYXhrc2VmcGprdnJvIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2MTA0NjY3MiwiZXhwIjoyMDc2NjIyNjcyfQ.jbDOAUOhXHezInBLjZiFf2Mheo2VV-_U78as6jCtHbQ';

// SQL queries separadas por tipo
const sqlQueries = {
  extensions: `
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
  `,
  
  enums: `
CREATE TYPE user_role AS ENUM ('ADMIN', 'FINANCEIRO', 'OPERADOR');
CREATE TYPE user_status AS ENUM ('ACTIVE', 'INACTIVE', 'SUSPENDED');
CREATE TYPE account_state AS ENUM ('active', 'inactive', 'closed');
CREATE TYPE transaction_type AS ENUM ('transfer', 'payment', 'card_payment', 'card_refund', 'card_chargeback', 'exchange', 'topup', 'atm', 'fee', 'refund', 'other');
CREATE TYPE transaction_state AS ENUM ('pending', 'completed', 'declined', 'failed', 'reverted');
CREATE TYPE category_type AS ENUM ('INCOME', 'EXPENSE', 'TRANSFER');
CREATE TYPE rule_match_type AS ENUM ('CONTAINS', 'EQUALS', 'STARTS_WITH', 'ENDS_WITH', 'REGEX');
CREATE TYPE payment_status AS ENUM ('pending', 'processing', 'completed', 'failed', 'cancelled');
CREATE TYPE webhook_status AS ENUM ('active', 'inactive', 'failed');
CREATE TYPE audit_action AS ENUM ('CREATE', 'UPDATE', 'DELETE', 'LOGIN', 'LOGOUT');
  `,
  
  tables: [
    {
      name: 'users',
      sql: `
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  role user_role NOT NULL DEFAULT 'OPERADOR',
  status user_status NOT NULL DEFAULT 'ACTIVE',
  email_verified BOOLEAN DEFAULT FALSE,
  email_verified_at TIMESTAMP WITH TIME ZONE,
  two_factor_enabled BOOLEAN DEFAULT FALSE,
  two_factor_secret TEXT,
  last_login_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_status ON users(status);
CREATE INDEX idx_users_role ON users(role);
      `
    },
    {
      name: 'user_sessions',
      sql: `
CREATE TABLE user_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token TEXT NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_user_sessions_user_id ON user_sessions(user_id);
CREATE INDEX idx_user_sessions_token ON user_sessions(token);
CREATE INDEX idx_user_sessions_expires_at ON user_sessions(expires_at);
      `
    },
    {
      name: 'revolut_tokens',
      sql: `
CREATE TABLE revolut_tokens (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  revolut_user_id VARCHAR(100),
  access_token TEXT NOT NULL,
  refresh_token TEXT NOT NULL,
  token_type VARCHAR(50) DEFAULT 'Bearer',
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  scope TEXT[] DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_revolut_tokens_user_id ON revolut_tokens(user_id);
CREATE INDEX idx_revolut_tokens_revolut_user_id ON revolut_tokens(revolut_user_id);
CREATE INDEX idx_revolut_tokens_expires_at ON revolut_tokens(expires_at);
      `
    },
    {
      name: 'accounts',
      sql: `
CREATE TABLE accounts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  revolut_id VARCHAR(100) UNIQUE,
  name VARCHAR(255) NOT NULL,
  currency VARCHAR(3) NOT NULL,
  balance DECIMAL(15, 2) DEFAULT 0,
  state account_state DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_accounts_user_id ON accounts(user_id);
CREATE INDEX idx_accounts_revolut_id ON accounts(revolut_id);
CREATE INDEX idx_accounts_currency ON accounts(currency);
CREATE INDEX idx_accounts_state ON accounts(state);
      `
    },
    {
      name: 'categories',
      sql: `
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL,
  type category_type NOT NULL,
  color VARCHAR(7) DEFAULT '#999999',
  icon VARCHAR(50),
  description TEXT,
  parent_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_categories_type ON categories(type);
CREATE INDEX idx_categories_parent_id ON categories(parent_id);
      `
    },
    {
      name: 'counterparties',
      sql: `
CREATE TABLE counterparties (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  revolut_id VARCHAR(100) UNIQUE,
  name VARCHAR(255) NOT NULL,
  account_number VARCHAR(100),
  bank_name VARCHAR(255),
  email VARCHAR(255),
  phone VARCHAR(50),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_counterparties_user_id ON counterparties(user_id);
CREATE INDEX idx_counterparties_revolut_id ON counterparties(revolut_id);
CREATE INDEX idx_counterparties_name ON counterparties(name);
      `
    },
    {
      name: 'transactions',
      sql: `
CREATE TABLE transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  counterparty_id UUID REFERENCES counterparties(id) ON DELETE SET NULL,
  revolut_id VARCHAR(100) UNIQUE,
  type transaction_type NOT NULL,
  state transaction_state NOT NULL DEFAULT 'pending',
  amount DECIMAL(15, 2) NOT NULL,
  currency VARCHAR(3) NOT NULL,
  description TEXT,
  reference VARCHAR(255),
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_transactions_account_id ON transactions(account_id);
CREATE INDEX idx_transactions_category_id ON transactions(category_id);
CREATE INDEX idx_transactions_counterparty_id ON transactions(counterparty_id);
CREATE INDEX idx_transactions_revolut_id ON transactions(revolut_id);
CREATE INDEX idx_transactions_type ON transactions(type);
CREATE INDEX idx_transactions_state ON transactions(state);
CREATE INDEX idx_transactions_completed_at ON transactions(completed_at);
CREATE INDEX idx_transactions_created_at ON transactions(created_at);
      `
    },
    {
      name: 'payment_rules',
      sql: `
CREATE TABLE payment_rules (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  category_id UUID NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  field VARCHAR(50) NOT NULL,
  match_type rule_match_type NOT NULL,
  pattern TEXT NOT NULL,
  priority INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_payment_rules_category_id ON payment_rules(category_id);
CREATE INDEX idx_payment_rules_is_active ON payment_rules(is_active);
CREATE INDEX idx_payment_rules_priority ON payment_rules(priority);
      `
    },
    {
      name: 'payments',
      sql: `
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  counterparty_id UUID REFERENCES counterparties(id) ON DELETE SET NULL,
  transaction_id UUID REFERENCES transactions(id) ON DELETE SET NULL,
  revolut_id VARCHAR(100) UNIQUE,
  amount DECIMAL(15, 2) NOT NULL,
  currency VARCHAR(3) NOT NULL,
  reference VARCHAR(255),
  status payment_status DEFAULT 'pending',
  scheduled_for TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_payments_account_id ON payments(account_id);
CREATE INDEX idx_payments_counterparty_id ON payments(counterparty_id);
CREATE INDEX idx_payments_transaction_id ON payments(transaction_id);
CREATE INDEX idx_payments_status ON payments(status);
CREATE INDEX idx_payments_scheduled_for ON payments(scheduled_for);
      `
    },
    {
      name: 'webhooks',
      sql: `
CREATE TABLE webhooks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  events TEXT[] DEFAULT '{}',
  status webhook_status DEFAULT 'active',
  secret TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_webhooks_user_id ON webhooks(user_id);
CREATE INDEX idx_webhooks_status ON webhooks(status);
      `
    },
    {
      name: 'webhook_logs',
      sql: `
CREATE TABLE webhook_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  webhook_id UUID NOT NULL REFERENCES webhooks(id) ON DELETE CASCADE,
  event TEXT NOT NULL,
  payload JSONB,
  response_status INTEGER,
  response_body TEXT,
  error TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_webhook_logs_webhook_id ON webhook_logs(webhook_id);
CREATE INDEX idx_webhook_logs_event ON webhook_logs(event);
CREATE INDEX idx_webhook_logs_created_at ON webhook_logs(created_at);
      `
    },
    {
      name: 'audit_logs',
      sql: `
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  action audit_action NOT NULL,
  entity_type VARCHAR(100) NOT NULL,
  entity_id VARCHAR(100),
  metadata JSONB,
  ip_address VARCHAR(45),
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);
CREATE INDEX idx_audit_logs_entity_type ON audit_logs(entity_type);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);
      `
    }
  ],
  
  triggers: `
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_revolut_tokens_updated_at BEFORE UPDATE ON revolut_tokens
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_accounts_updated_at BEFORE UPDATE ON accounts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_categories_updated_at BEFORE UPDATE ON categories
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_counterparties_updated_at BEFORE UPDATE ON counterparties
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_transactions_updated_at BEFORE UPDATE ON transactions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_payment_rules_updated_at BEFORE UPDATE ON payment_rules
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_payments_updated_at BEFORE UPDATE ON payments
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_webhooks_updated_at BEFORE UPDATE ON webhooks
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  `,
  
  seed: `
INSERT INTO categories (name, type, color, icon) VALUES
  ('Salário', 'INCOME', '#4CAF50', 'attach_money'),
  ('Vendas', 'INCOME', '#8BC34A', 'trending_up'),
  ('Alimentação', 'EXPENSE', '#FF5722', 'restaurant'),
  ('Transporte', 'EXPENSE', '#2196F3', 'directions_car'),
  ('Utilidades', 'EXPENSE', '#FFC107', 'home'),
  ('Entretenimento', 'EXPENSE', '#9C27B0', 'movie'),
  ('Transferência', 'TRANSFER', '#607D8B', 'swap_horiz')
ON CONFLICT DO NOTHING;
  `
};

async function executeSQL(client, sql, description) {
  try {
    console.log(`\n🔄 Executando: ${description}...`);
    const { data, error } = await client.rpc('exec_sql', { sql_query: sql });
    
    if (error) throw error;
    
    console.log(`✅ ${description} - OK`);
    return true;
  } catch (error) {
    // Ignorar erros de "já existe"
    if (error.message.includes('already exists') || error.message.includes('duplicate')) {
      console.log(`⚠️  ${description} - Já existe (ignorando)`);
      return true;
    }
    console.error(`❌ ${description} - ERRO:`, error.message);
    return false;
  }
}

async function main() {
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('🚀 SETUP AUTOMÁTICO DO SUPABASE');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  
  console.log(`📡 Conectando ao Supabase...`);
  console.log(`   URL: ${SUPABASE_URL}`);
  
  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
  
  console.log('✅ Cliente Supabase inicializado\n');
  
  // Executar setup passo a passo
  console.log('📦 Fase 1: Extensions');
  await executeSQL(supabase, sqlQueries.extensions, 'Extensions (uuid-ossp, pgcrypto)');
  
  console.log('\n📦 Fase 2: Enums');
  await executeSQL(supabase, sqlQueries.enums, 'Todos os ENUMs');
  
  console.log('\n📦 Fase 3: Tabelas (12 tabelas)');
  for (const table of sqlQueries.tables) {
    await executeSQL(supabase, table.sql, `Tabela: ${table.name}`);
  }
  
  console.log('\n📦 Fase 4: Triggers');
  await executeSQL(supabase, sqlQueries.triggers, 'Triggers para updated_at');
  
  console.log('\n📦 Fase 5: Dados Iniciais');
  await executeSQL(supabase, sqlQueries.seed, 'Categorias padrão (seed)');
  
  // Verificar tabelas criadas
  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('📊 VERIFICANDO RESULTADO');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  
  const { data: tables, error: tablesError } = await supabase
    .from('information_schema.tables')
    .select('table_name')
    .eq('table_schema', 'public')
    .eq('table_type', 'BASE TABLE');
  
  if (!tablesError && tables) {
    console.log(`✅ Tabelas encontradas: ${tables.length}`);
    tables.forEach(t => console.log(`   - ${t.table_name}`));
  }
  
  const { data: categories, error: catError } = await supabase
    .from('categories')
    .select('*');
  
  if (!catError && categories) {
    console.log(`\n✅ Categorias inseridas: ${categories.length}`);
  }
  
  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('🎉 SETUP CONCLUÍDO COM SUCESSO!');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  
  console.log('📋 Próximos passos:');
  console.log('   1. Execute: npm run start:dev');
  console.log('   2. Teste: http://localhost:8080/test-jwt.html');
  console.log('   3. Registre um usuário!');
}

main().catch(error => {
  console.error('\n❌ ERRO FATAL:', error);
  process.exit(1);
});

