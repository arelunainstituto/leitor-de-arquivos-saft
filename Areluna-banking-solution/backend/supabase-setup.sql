-- ==========================================
-- ARELUNA BANKING SOLUTION - SUPABASE SETUP
-- ==========================================
-- Execute este script no Supabase SQL Editor
-- Dashboard > SQL Editor > New Query > Cole e Execute

-- ==========================================
-- EXTENSIONS
-- ==========================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ==========================================
-- ENUMS
-- ==========================================

-- User Roles
CREATE TYPE user_role AS ENUM ('ADMIN', 'FINANCEIRO', 'OPERADOR');

-- User Status
CREATE TYPE user_status AS ENUM ('ACTIVE', 'INACTIVE', 'SUSPENDED');

-- Account State
CREATE TYPE account_state AS ENUM ('active', 'inactive', 'closed');

-- Transaction Type
CREATE TYPE transaction_type AS ENUM (
  'transfer', 'payment', 'card_payment', 'card_refund', 
  'card_chargeback', 'exchange', 'topup', 'atm', 
  'fee', 'refund', 'other'
);

-- Transaction State
CREATE TYPE transaction_state AS ENUM (
  'pending', 'completed', 'declined', 'failed', 'reverted'
);

-- Category Type
CREATE TYPE category_type AS ENUM ('INCOME', 'EXPENSE', 'TRANSFER');

-- Rule Match Type
CREATE TYPE rule_match_type AS ENUM ('CONTAINS', 'EQUALS', 'STARTS_WITH', 'ENDS_WITH', 'REGEX');

-- Payment Status
CREATE TYPE payment_status AS ENUM ('pending', 'processing', 'completed', 'failed', 'cancelled');

-- Webhook Status
CREATE TYPE webhook_status AS ENUM ('active', 'inactive', 'failed');

-- Audit Action
CREATE TYPE audit_action AS ENUM ('CREATE', 'UPDATE', 'DELETE', 'LOGIN', 'LOGOUT');

-- ==========================================
-- TABELA: users
-- ==========================================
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

-- Índices para users
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_status ON users(status);
CREATE INDEX idx_users_role ON users(role);

-- ==========================================
-- TABELA: user_sessions
-- ==========================================
CREATE TABLE user_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token TEXT NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices para user_sessions
CREATE INDEX idx_user_sessions_user_id ON user_sessions(user_id);
CREATE INDEX idx_user_sessions_token ON user_sessions(token);
CREATE INDEX idx_user_sessions_expires_at ON user_sessions(expires_at);

-- ==========================================
-- TABELA: revolut_tokens
-- ==========================================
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

-- Índices para revolut_tokens
CREATE INDEX idx_revolut_tokens_user_id ON revolut_tokens(user_id);
CREATE INDEX idx_revolut_tokens_revolut_user_id ON revolut_tokens(revolut_user_id);
CREATE INDEX idx_revolut_tokens_expires_at ON revolut_tokens(expires_at);

-- ==========================================
-- TABELA: accounts
-- ==========================================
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

-- Índices para accounts
CREATE INDEX idx_accounts_user_id ON accounts(user_id);
CREATE INDEX idx_accounts_revolut_id ON accounts(revolut_id);
CREATE INDEX idx_accounts_currency ON accounts(currency);
CREATE INDEX idx_accounts_state ON accounts(state);

-- ==========================================
-- TABELA: categories
-- ==========================================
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

-- Índices para categories
CREATE INDEX idx_categories_type ON categories(type);
CREATE INDEX idx_categories_parent_id ON categories(parent_id);

-- ==========================================
-- TABELA: counterparties
-- ==========================================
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

-- Índices para counterparties
CREATE INDEX idx_counterparties_user_id ON counterparties(user_id);
CREATE INDEX idx_counterparties_revolut_id ON counterparties(revolut_id);
CREATE INDEX idx_counterparties_name ON counterparties(name);

-- ==========================================
-- TABELA: transactions
-- ==========================================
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

-- Índices para transactions
CREATE INDEX idx_transactions_account_id ON transactions(account_id);
CREATE INDEX idx_transactions_category_id ON transactions(category_id);
CREATE INDEX idx_transactions_counterparty_id ON transactions(counterparty_id);
CREATE INDEX idx_transactions_revolut_id ON transactions(revolut_id);
CREATE INDEX idx_transactions_type ON transactions(type);
CREATE INDEX idx_transactions_state ON transactions(state);
CREATE INDEX idx_transactions_completed_at ON transactions(completed_at);
CREATE INDEX idx_transactions_created_at ON transactions(created_at);

-- ==========================================
-- TABELA: payment_rules
-- ==========================================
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

-- Índices para payment_rules
CREATE INDEX idx_payment_rules_category_id ON payment_rules(category_id);
CREATE INDEX idx_payment_rules_is_active ON payment_rules(is_active);
CREATE INDEX idx_payment_rules_priority ON payment_rules(priority);

-- ==========================================
-- TABELA: payments
-- ==========================================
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

-- Índices para payments
CREATE INDEX idx_payments_account_id ON payments(account_id);
CREATE INDEX idx_payments_counterparty_id ON payments(counterparty_id);
CREATE INDEX idx_payments_transaction_id ON payments(transaction_id);
CREATE INDEX idx_payments_status ON payments(status);
CREATE INDEX idx_payments_scheduled_for ON payments(scheduled_for);

-- ==========================================
-- TABELA: webhooks
-- ==========================================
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

-- Índices para webhooks
CREATE INDEX idx_webhooks_user_id ON webhooks(user_id);
CREATE INDEX idx_webhooks_status ON webhooks(status);

-- ==========================================
-- TABELA: webhook_logs
-- ==========================================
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

-- Índices para webhook_logs
CREATE INDEX idx_webhook_logs_webhook_id ON webhook_logs(webhook_id);
CREATE INDEX idx_webhook_logs_event ON webhook_logs(event);
CREATE INDEX idx_webhook_logs_created_at ON webhook_logs(created_at);

-- ==========================================
-- TABELA: audit_logs
-- ==========================================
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

-- Índices para audit_logs
CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);
CREATE INDEX idx_audit_logs_entity_type ON audit_logs(entity_type);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);

-- ==========================================
-- TRIGGERS PARA UPDATED_AT
-- ==========================================

-- Função para atualizar updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Aplicar trigger em todas as tabelas com updated_at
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

-- ==========================================
-- DADOS INICIAIS (SEED)
-- ==========================================

-- Inserir usuário admin
INSERT INTO users (email, password_hash, first_name, last_name, role, status, email_verified)
VALUES (
  'admin@areluna.pt',
  '$2b$10$YourHashedPasswordHere', -- Substitua por hash real
  'Admin',
  'AreLuna',
  'ADMIN',
  'ACTIVE',
  TRUE
);

-- Inserir categorias padrão
INSERT INTO categories (name, type, color, icon) VALUES
  ('Salário', 'INCOME', '#4CAF50', 'attach_money'),
  ('Vendas', 'INCOME', '#8BC34A', 'trending_up'),
  ('Alimentação', 'EXPENSE', '#FF5722', 'restaurant'),
  ('Transporte', 'EXPENSE', '#2196F3', 'directions_car'),
  ('Utilidades', 'EXPENSE', '#FFC107', 'home'),
  ('Entretenimento', 'EXPENSE', '#9C27B0', 'movie'),
  ('Transferência', 'TRANSFER', '#607D8B', 'swap_horiz');

-- ==========================================
-- COMENTÁRIOS
-- ==========================================

COMMENT ON TABLE users IS 'Utilizadores do sistema';
COMMENT ON TABLE user_sessions IS 'Sessões de refresh tokens JWT';
COMMENT ON TABLE revolut_tokens IS 'Tokens OAuth2 da Revolut (encriptados)';
COMMENT ON TABLE accounts IS 'Contas bancárias Revolut';
COMMENT ON TABLE transactions IS 'Transações bancárias';
COMMENT ON TABLE categories IS 'Categorias para classificação';
COMMENT ON TABLE counterparties IS 'Beneficiários/Remetentes';
COMMENT ON TABLE payment_rules IS 'Regras de classificação automática';
COMMENT ON TABLE payments IS 'Pagamentos agendados';
COMMENT ON TABLE webhooks IS 'Webhooks configurados';
COMMENT ON TABLE webhook_logs IS 'Log de eventos de webhooks';
COMMENT ON TABLE audit_logs IS 'Log de auditoria do sistema';

-- ==========================================
-- FIM DO SCRIPT
-- ==========================================

-- Verificar tabelas criadas
SELECT 
  table_name,
  (SELECT COUNT(*) FROM information_schema.columns WHERE table_name = t.table_name) as column_count
FROM information_schema.tables t
WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
ORDER BY table_name;

