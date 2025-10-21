#!/usr/bin/env node

/**
 * SETUP via Supabase REST API
 * Não precisa de DATABASE_URL, usa apenas as chaves da API
 */

const { createClient } = require('@supabase/supabase-js');
const { readFileSync } = require('fs');
const { join } = require('path');

const SUPABASE_URL = 'https://upqobxygaxksefpjkvro.supabase.co';
const SUPABASE_SERVICE_ROLE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVwcW9ieHlnYXhrc2VmcGprdnJvIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2MTA0NjY3MiwiZXhwIjoyMDc2NjIyNjcyfQ.jbDOAUOhXHezInBLjZiFf2Mheo2VV-_U78as6jCtHbQ';

console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('🚀 SETUP SUPABASE VIA API REST');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  },
  db: {
    schema: 'public'
  }
});

async function executeSQLViaHTTP(sql) {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/exec_sql`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'apikey': SUPABASE_SERVICE_ROLE_KEY,
      'Authorization': `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
      'Prefer': 'return=minimal'
    },
    body: JSON.stringify({ query: sql })
  });
  
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`HTTP ${response.status}: ${text}`);
  }
  
  return response;
}

async function main() {
  console.log('📡 Testando conexão com Supabase...');
  
  try {
    // Testar conexão listando tabelas existentes
    const { data, error } = await supabase
      .from('information_schema.tables')
      .select('table_name')
      .eq('table_schema', 'public')
      .limit(1);
    
    if (error && !error.message.includes('does not exist')) {
      throw error;
    }
    
    console.log('✅ Conectado ao Supabase!\n');
  } catch (error) {
    console.log('⚠️  Primeira conexão:', error.message);
    console.log('   Continuando com setup...\n');
  }

  // Ler arquivo SQL
  const sqlFile = join(__dirname, 'supabase-setup.sql');
  console.log(`📄 Lendo: ${sqlFile}`);
  const fullSQL = readFileSync(sqlFile, 'utf-8');
  console.log(`✅ SQL carregado (${Math.round(fullSQL.length / 1024)}KB)\n`);

  // Executar via SQL direto (usar a API do Supabase Database)
  console.log('🔧 Executando SQL via Supabase API...\n');
  
  // Dividir em comandos menores
  const sqlCommands = [
    {
      name: '1. Extensions',
      sql: `CREATE EXTENSION IF NOT EXISTS "uuid-ossp"; CREATE EXTENSION IF NOT EXISTS "pgcrypto";`
    },
    {
      name: '2. Enum: user_role',
      sql: `DO $$ BEGIN CREATE TYPE user_role AS ENUM ('ADMIN', 'FINANCEIRO', 'OPERADOR'); EXCEPTION WHEN duplicate_object THEN null; END $$;`
    },
    {
      name: '3. Enum: user_status',
      sql: `DO $$ BEGIN CREATE TYPE user_status AS ENUM ('ACTIVE', 'INACTIVE', 'SUSPENDED'); EXCEPTION WHEN duplicate_object THEN null; END $$;`
    },
    {
      name: '4. Enum: account_state',
      sql: `DO $$ BEGIN CREATE TYPE account_state AS ENUM ('active', 'inactive', 'closed'); EXCEPTION WHEN duplicate_object THEN null; END $$;`
    },
    {
      name: '5. Enum: transaction_type',
      sql: `DO $$ BEGIN CREATE TYPE transaction_type AS ENUM ('transfer', 'payment', 'card_payment', 'card_refund', 'card_chargeback', 'exchange', 'topup', 'atm', 'fee', 'refund', 'other'); EXCEPTION WHEN duplicate_object THEN null; END $$;`
    },
    {
      name: '6. Enum: transaction_state',
      sql: `DO $$ BEGIN CREATE TYPE transaction_state AS ENUM ('pending', 'completed', 'declined', 'failed', 'reverted'); EXCEPTION WHEN duplicate_object THEN null; END $$;`
    },
    {
      name: '7. Enum: category_type',
      sql: `DO $$ BEGIN CREATE TYPE category_type AS ENUM ('INCOME', 'EXPENSE', 'TRANSFER'); EXCEPTION WHEN duplicate_object THEN null; END $$;`
    },
    {
      name: '8. Enum: rule_match_type',
      sql: `DO $$ BEGIN CREATE TYPE rule_match_type AS ENUM ('CONTAINS', 'EQUALS', 'STARTS_WITH', 'ENDS_WITH', 'REGEX'); EXCEPTION WHEN duplicate_object THEN null; END $$;`
    },
    {
      name: '9. Enum: payment_status',
      sql: `DO $$ BEGIN CREATE TYPE payment_status AS ENUM ('pending', 'processing', 'completed', 'failed', 'cancelled'); EXCEPTION WHEN duplicate_object THEN null; END $$;`
    },
    {
      name: '10. Enum: webhook_status',
      sql: `DO $$ BEGIN CREATE TYPE webhook_status AS ENUM ('active', 'inactive', 'failed'); EXCEPTION WHEN duplicate_object THEN null; END $$;`
    },
    {
      name: '11. Enum: audit_action',
      sql: `DO $$ BEGIN CREATE TYPE audit_action AS ENUM ('CREATE', 'UPDATE', 'DELETE', 'LOGIN', 'LOGOUT'); EXCEPTION WHEN duplicate_object THEN null; END $$;`
    }
  ];

  // Usar o SQL Editor do Supabase via HTTP
  console.log('⚠️  Supabase não permite execução direta de DDL via REST API\n');
  console.log('📋 SOLUÇÃO: Use o Dashboard do Supabase\n');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  console.log('🔗 ABRA ESTE LINK:');
  console.log('   https://supabase.com/dashboard/project/upqobxygaxksefpjkvro/sql/new\n');
  console.log('📄 COPIE O ARQUIVO:');
  console.log('   backend/supabase-setup.sql\n');
  console.log('▶️  CLIQUE EM: Run\n');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  console.log('💡 OU: Use a linha de comando do Supabase CLI:');
  console.log('   npx supabase db push --db-url "SUA_URL"\n');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  
  // Tentar verificar se já existem tabelas
  try {
    const { data: tables } = await supabase.rpc('__get_tables', {});
    console.log('✅ Já existem tabelas criadas:', tables?.length || 0);
  } catch (e) {
    console.log('ℹ️  Ainda não há tabelas criadas');
  }
  
  console.log('\n🎯 RESUMO:');
  console.log('   1. Abra o SQL Editor do Supabase ☝️');
  console.log('   2. Cole o conteúdo de supabase-setup.sql');
  console.log('   3. Clique em "Run"');
  console.log('   4. Execute: npm run start:dev');
  console.log('   5. Teste: http://localhost:8080/test-jwt.html\n');
}

main().catch(error => {
  console.error('\n❌ Erro:', error.message);
  process.exit(1);
});

