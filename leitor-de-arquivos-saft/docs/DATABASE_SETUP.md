# 🗄️ Setup da Base de Dados PostgreSQL via Supabase

## 📋 Visão Geral

Este guia explica como configurar a base de dados PostgreSQL via Supabase para o SAF-T Import System + Areluna Banking Solutions.

---

## 🏗️ Arquitetura do Schema

### Módulos Principais

1. **Autenticação** - Users, Sessions
2. **Empresas** - Companies, CompanyUsers
3. **SAF-T** - Files, Invoices, Customers, Products
4. **Banking** - BankAccounts, Transactions
5. **Audit** - AuditLogs
6. **Integrações** - Integrations, SystemConfig

### Diagrama ER (Simplificado)

```
┌─────────┐       ┌────────────┐       ┌───────────┐
│  Users  │───────│ CompanyUser│───────│ Companies │
└─────────┘       └────────────┘       └───────────┘
     │                                        │
     │                                        ├─────────────┐
     │                                        │             │
┌─────────────┐                      ┌───────────┐  ┌─────────────┐
│ UserSession │                      │ SAFTFiles │  │BankAccounts │
└─────────────┘                      └───────────┘  └─────────────┘
                                           │              │
                    ┌──────────────────────┼──────┐       │
                    │          │           │      │       │
              ┌──────────┐ ┌─────────┐ ┌────────┐ │  ┌──────────────┐
              │Customers │ │Products │ │Invoices│ │  │ Transactions │
              └──────────┘ └─────────┘ └────────┘ │  └──────────────┘
                                           │      │
                                      ┌────────────┘
                                      │
                                ┌─────────────┐
                                │InvoiceLines │
                                └─────────────┘
```

---

## 🚀 Setup Passo a Passo

### 1. Criar Projeto no Supabase

1. Acesse [supabase.com](https://supabase.com)
2. Crie uma nova organização (Grupo AreLuna)
3. Crie um novo projeto:
   - **Name**: `saft-import-system`
   - **Database Password**: (guarde em local seguro)
   - **Region**: Europe (Frankfurt) - mais próximo de PT
   - **Pricing**: Free ou Pro (recomendado para produção)

4. Aguarde ~2 minutos para o projeto ser provisionado

### 2. Obter Credenciais

No dashboard do Supabase:

1. Vá em **Settings** → **Database**
2. Copie a **Connection String** (URI mode):
   ```
   postgresql://postgres:[PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres
   ```

3. Vá em **Settings** → **API**
4. Copie:
   - `URL` (ex: `https://xxxxx.supabase.co`)
   - `anon` key (public)
   - `service_role` key (private)

### 3. Configurar Variáveis de Ambiente

Copie o arquivo de exemplo:

```bash
cp env.example.txt .env
```

Edite `.env` e preencha:

```env
DATABASE_URL="postgresql://postgres:[YOUR-PASSWORD]@db.[YOUR-PROJECT-REF].supabase.co:5432/postgres"
DIRECT_URL="postgresql://postgres:[YOUR-PASSWORD]@db.[YOUR-PROJECT-REF].supabase.co:5432/postgres"

SUPABASE_URL=https://[YOUR-PROJECT-REF].supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

JWT_SECRET=generate-a-strong-random-key-here
```

**Gerar JWT Secret:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 4. Instalar Dependências do Prisma

```bash
npm install @prisma/client
npm install -D prisma tsx @types/bcryptjs
npm install bcryptjs
```

### 5. Inicializar Prisma

```bash
# Gerar Prisma Client
npx prisma generate

# Ver schema no Prisma Studio (opcional)
npx prisma studio
```

### 6. Executar Migrações

```bash
# Aplicar migrations ao banco de dados
npx prisma migrate deploy

# OU criar nova migration (desenvolvimento)
npx prisma migrate dev --name init
```

### 7. Seed com Dados Iniciais

```bash
# Executar seed
npx prisma db seed

# Ou manualmente:
npx tsx prisma/seed.ts
```

**Seed criará:**
- ✅ 3 Empresas (INST, PINK, PROST)
- ✅ 1 Admin (admin@areluna.pt)
- ✅ 1 Utilizador Teste (teste@areluna.pt)
- ✅ Permissões de acesso
- ✅ Configurações do sistema
- ✅ Conta bancária de exemplo

### 8. Verificar Setup

```bash
# Conectar ao banco
npx prisma studio

# Ou via SQL
npx prisma db execute --stdin < check-setup.sql
```

**check-setup.sql:**
```sql
SELECT 'Companies' as table_name, COUNT(*) as count FROM companies
UNION ALL
SELECT 'Users', COUNT(*) FROM users
UNION ALL
SELECT 'Company Users', COUNT(*) FROM company_users;
```

---

## 📊 Tabelas Criadas

### Autenticação
- `users` - Utilizadores do sistema
- `user_sessions` - Sessões ativas
- `company_users` - Relação utilizador-empresa

### Empresas
- `companies` - Empresas do grupo

### SAF-T
- `saft_files` - Arquivos processados
- `customers` - Clientes extraídos
- `products` - Produtos/serviços
- `invoices` - Faturas
- `invoice_lines` - Linhas das faturas

### Banking
- `bank_accounts` - Contas bancárias
- `transactions` - Transações bancárias

### Sistema
- `audit_logs` - Logs de auditoria
- `system_config` - Configurações
- `integrations` - Integrações externas

---

## 🔐 Credenciais Padrão (após seed)

### Admin
- **Email**: `admin@areluna.pt`
- **Password**: `Admin@2025`
- **Role**: ADMIN
- **Access**: Todas as empresas

### Teste
- **Email**: `teste@areluna.pt`
- **Password**: `Test@2025`
- **Role**: USER
- **Access**: Instituto AreLuna apenas

⚠️ **IMPORTANTE**: Altere estas passwords em produção!

---

## 🔄 Comandos Úteis do Prisma

### Desenvolvimento
```bash
# Criar nova migration
npx prisma migrate dev --name add_new_feature

# Reset database (⚠️ apaga todos os dados!)
npx prisma migrate reset

# Ver status das migrations
npx prisma migrate status

# Formatar schema.prisma
npx prisma format
```

### Produção
```bash
# Aplicar migrations (sem prompt)
npx prisma migrate deploy

# Gerar Prisma Client
npx prisma generate
```

### Inspeção
```bash
# Abrir Prisma Studio (GUI)
npx prisma studio

# Validar schema
npx prisma validate

# Pull schema do banco (reverse engineer)
npx prisma db pull
```

---

## 🏢 Empresas do Grupo AreLuna

As seguintes empresas são criadas automaticamente:

| Código | Nome            | NIF         | Status  |
|--------|-----------------|-------------|---------|
| INST   | Instituto AreLuna| 516562240   | ✅ Ativo |
| PINK   | Pinklegion      | 123456789*  | ✅ Ativo |
| PROST  | ProStoral       | 987654321*  | ✅ Ativo |

\* Substitua pelos NIFs reais no arquivo `prisma/seed.ts`

---

## 🔗 Integrações

### Banking API (Areluna Banking Solutions)

O schema inclui tabelas para integração com o sistema bancário:

- **BankAccount** - Contas bancárias por empresa
- **Transaction** - Movimentos bancários
- **Reconciliation** - Status de reconciliação

**Endpoints de Integração:**
```typescript
// Sincronizar transações
POST /api/banking/sync/:companyId

// Reconciliar transação com fatura
POST /api/banking/reconcile
{
  "transactionId": "uuid",
  "invoiceId": "uuid"
}
```

### Webhook para Transações

Configure no Supabase:

```sql
-- Criar função para notificar novas transações
CREATE OR REPLACE FUNCTION notify_new_transaction()
RETURNS trigger AS $$
BEGIN
  PERFORM pg_notify(
    'new_transaction',
    json_build_object(
      'id', NEW.id,
      'company_id', NEW.company_id,
      'amount', NEW.amount
    )::text
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Criar trigger
CREATE TRIGGER on_transaction_created
  AFTER INSERT ON transactions
  FOR EACH ROW
  EXECUTE FUNCTION notify_new_transaction();
```

---

## 📈 Monitorização

### Métricas Importantes

1. **Tamanho da Base de Dados**
```sql
SELECT 
  pg_size_pretty(pg_database_size(current_database())) as db_size;
```

2. **Top Tabelas por Tamanho**
```sql
SELECT 
  schemaname,
  tablename,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) as size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC
LIMIT 10;
```

3. **Conexões Ativas**
```sql
SELECT count(*) as active_connections
FROM pg_stat_activity
WHERE datname = current_database();
```

---

## 🛡️ Segurança

### Row Level Security (RLS)

O Supabase suporta RLS nativo. Exemplo:

```sql
-- Habilitar RLS na tabela companies
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;

-- Política: Users só veem empresas que têm acesso
CREATE POLICY "Users can view their companies"
  ON companies
  FOR SELECT
  USING (
    id IN (
      SELECT company_id 
      FROM company_users 
      WHERE user_id = auth.uid()
    )
  );
```

### Backup Automático

Supabase faz backups diários automáticos no plano Pro:
- Retenção: 7 dias (Free) / 30 dias (Pro)
- Point-in-time recovery: Disponível no Pro

---

## 🔧 Troubleshooting

### Erro: "Can't reach database server"
```bash
# Verificar se a connection string está correta
echo $DATABASE_URL

# Testar conexão
npx prisma db execute --stdin <<< "SELECT 1;"
```

### Erro: "Migration already applied"
```bash
# Marcar migration como aplicada (se já foi aplicada manualmente)
npx prisma migrate resolve --applied 20251021_initial_schema
```

### Erro: "Unique constraint failed"
```bash
# Limpar dados e reexecutar seed
npx prisma migrate reset --skip-seed
npx tsx prisma/seed.ts
```

---

## 📞 Suporte

- **Prisma Docs**: https://www.prisma.io/docs
- **Supabase Docs**: https://supabase.com/docs
- **Grupo AreLuna**: suporte@areluna.pt

---

## ✅ Checklist de Setup

- [ ] Projeto Supabase criado
- [ ] Variáveis de ambiente configuradas
- [ ] Prisma instalado e configurado
- [ ] Migrations aplicadas
- [ ] Seed executado com sucesso
- [ ] Dados de teste verificados no Prisma Studio
- [ ] Credenciais de admin testadas
- [ ] Backup inicial criado
- [ ] RLS configurado (produção)
- [ ] Webhooks configurados (se aplicável)

**Após completar todos os passos, seu sistema está pronto para uso!** 🎉

