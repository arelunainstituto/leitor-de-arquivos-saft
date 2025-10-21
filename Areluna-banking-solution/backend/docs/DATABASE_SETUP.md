# 📚 Setup da Base de Dados - LunaBotBank (LBB)

Este guia explica como configurar a base de dados PostgreSQL via Supabase usando Prisma ORM.

## 📋 Pré-requisitos

- Node.js 18+ instalado
- Conta no Supabase (gratuita): [supabase.com](https://supabase.com)
- npm ou yarn

## 🚀 Passo 1: Criar Projeto no Supabase

1. Aceda a [supabase.com](https://supabase.com) e faça login
2. Clique em **"New Project"**
3. Configure o projeto:
   - **Name:** LunaBotBank
   - **Database Password:** Escolha uma password forte e guarde-a
   - **Region:** Europe West (Ireland) - ou o mais próximo
   - **Pricing Plan:** Free (para desenvolvimento)
4. Aguarde 2-3 minutos enquanto o projeto é criado

## 🔧 Passo 2: Obter Connection String

1. No dashboard do Supabase, vá para **Settings** → **Database**
2. Na secção **Connection string**, escolha **URI**
3. Copie a string que começa com `postgresql://postgres:[YOUR-PASSWORD]@...`
4. Substitua `[YOUR-PASSWORD]` pela password que escolheu no Passo 1

Exemplo:
```
postgresql://postgres:SuaPasswordSegura123@db.abcdefghijklmnop.supabase.co:5432/postgres
```

## 📝 Passo 3: Configurar Variáveis de Ambiente

1. No diretório `backend/`, copie o ficheiro de exemplo:
   ```bash
   cd backend
   cp .env.example .env
   ```

2. Edite o ficheiro `.env` e atualize a variável `DATABASE_URL`:
   ```env
   DATABASE_URL=postgresql://postgres:SuaPasswordSegura123@db.abcdefghijklmnop.supabase.co:5432/postgres?schema=public
   ```

3. Configure também outras variáveis importantes:
   ```env
   JWT_SECRET=gere-uma-chave-secreta-forte
   ENCRYPTION_KEY=gere-uma-chave-de-32-bytes-hex
   ```

   **Gerar chaves seguras:**
   ```bash
   # JWT Secret
   openssl rand -base64 32
   
   # Encryption Key
   openssl rand -hex 32
   ```

## 📦 Passo 4: Instalar Dependências

```bash
npm install
```

Isto irá instalar:
- `@prisma/client` - Cliente Prisma para queries
- `prisma` - CLI do Prisma
- `bcrypt` - Para hash de passwords

## 🗃️ Passo 5: Gerar Cliente Prisma

```bash
npm run prisma:generate
```

Este comando gera o cliente TypeScript baseado no schema.

## 🔄 Passo 6: Executar Migrações

```bash
npm run prisma:migrate
```

Quando solicitado, dê um nome à migração:
```
✔ Enter a name for the new migration: › initial_setup
```

Isto irá:
- Criar todas as tabelas na base de dados
- Gerar uma pasta `prisma/migrations/` com o histórico
- Aplicar as mudanças no Supabase

## 🌱 Passo 7: Popular Base de Dados (Seed)

```bash
npm run prisma:seed
```

Isto irá criar:
- ✅ **3 utilizadores** de teste:
  - `admin@areluna.pt` (ADMIN)
  - `financeiro@areluna.pt` (FINANCEIRO)
  - `operador@areluna.pt` (OPERADOR)
  - Password para todos: `Password123!`

- ✅ **8 categorias** (Receitas, Despesas, Transferências)
- ✅ **3 regras** de classificação automática
- ✅ **3 contas** Revolut mockadas (EUR, USD, GBP)
- ✅ **4 contrapartes** de exemplo
- ✅ **6 transações** de exemplo
- ✅ **1 webhook** configurado
- ✅ **3 logs** de auditoria

## 🔍 Passo 8: Verificar Base de Dados

### Opção A: Prisma Studio (Recomendado)

Interface visual para explorar os dados:

```bash
npm run prisma:studio
```

Abre automaticamente em: http://localhost:5555

### Opção B: Supabase Dashboard

1. Vá para o dashboard do Supabase
2. Selecione **Table Editor** no menu lateral
3. Explore as tabelas criadas

### Opção C: SQL Editor

No Supabase, vá para **SQL Editor** e execute:

```sql
-- Ver utilizadores
SELECT id, email, role, status FROM users;

-- Ver contas
SELECT id, name, currency, balance, state FROM accounts;

-- Ver transações
SELECT id, amount, currency, description, state, created_date 
FROM transactions 
ORDER BY created_date DESC;

-- Ver categorias
SELECT id, name, type, is_active FROM categories;
```

## 📊 Estrutura da Base de Dados

### Tabelas Principais

| Tabela | Descrição |
|--------|-----------|
| `users` | Utilizadores do sistema |
| `user_sessions` | Sessões ativas |
| `accounts` | Contas bancárias Revolut |
| `transactions` | Transações bancárias |
| `counterparties` | Destinatários/remetentes |
| `categories` | Categorias de transações |
| `payment_rules` | Regras de classificação automática |
| `payments` | Pagamentos manuais via API |
| `webhooks` | Configuração de webhooks |
| `webhook_logs` | Logs de eventos webhook |
| `audit_logs` | Auditoria de ações |
| `revolut_tokens` | Tokens OAuth do Revolut |

### Enums

- **UserRole:** `ADMIN`, `FINANCEIRO`, `OPERADOR`, `VISUALIZADOR`
- **UserStatus:** `ACTIVE`, `INACTIVE`, `SUSPENDED`, `PENDING_VERIFICATION`
- **TransactionType:** `CARD_PAYMENT`, `TRANSFER`, `EXCHANGE`, `FEE`, etc.
- **TransactionState:** `PENDING`, `COMPLETED`, `DECLINED`, `FAILED`
- **CategoryType:** `INCOME`, `EXPENSE`, `TRANSFER`

## 🔄 Comandos Úteis

```bash
# Gerar cliente Prisma (após alterar schema)
npm run prisma:generate

# Criar nova migração
npm run prisma:migrate

# Aplicar migrações em produção
npm run prisma:migrate:deploy

# Resetar base de dados (CUIDADO!)
npx prisma migrate reset

# Abrir Prisma Studio
npm run prisma:studio

# Re-popular base de dados
npm run prisma:seed

# Ver status das migrações
npx prisma migrate status

# Formatar schema.prisma
npx prisma format
```

## 🛠️ Modificar o Schema

1. Edite `prisma/schema.prisma`
2. Execute:
   ```bash
   npm run prisma:migrate
   ```
3. Dê um nome descritivo à migração (ex: `add_notifications_table`)
4. Commit os ficheiros de migração no Git

## 🔐 Segurança

### ⚠️ IMPORTANTE - Dados Sensíveis

1. **NUNCA** faça commit do ficheiro `.env`
2. **Tokens Revolut** devem ser encriptados antes de guardar:
   ```typescript
   import * as crypto from 'crypto';
   
   function encrypt(text: string): string {
     const key = Buffer.from(process.env.ENCRYPTION_KEY, 'hex');
     const iv = crypto.randomBytes(16);
     const cipher = crypto.createCipheriv('aes-256-cbc', key, iv);
     let encrypted = cipher.update(text, 'utf8', 'hex');
     encrypted += cipher.final('hex');
     return iv.toString('hex') + ':' + encrypted;
   }
   ```

3. **Passwords** já estão protegidas com bcrypt no seed

### Row Level Security (RLS)

Para produção, ative RLS no Supabase:

```sql
-- Exemplo: Apenas owners podem ver seus tokens
ALTER TABLE revolut_tokens ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can only see their own tokens"
ON revolut_tokens FOR SELECT
USING (auth.uid() = user_id);
```

## 🧪 Testes

Para testes, use uma base de dados separada:

```bash
# .env.test
DATABASE_URL=postgresql://postgres:password@localhost:5432/lunabotbank_test
```

## 📚 Recursos

- [Documentação Prisma](https://www.prisma.io/docs)
- [Documentação Supabase](https://supabase.com/docs)
- [Prisma Schema Reference](https://www.prisma.io/docs/reference/api-reference/prisma-schema-reference)

## 🆘 Troubleshooting

### Erro: "Can't reach database server"

- Verifique se a `DATABASE_URL` está correta
- Confirme que a password não tem caracteres especiais não escapados
- Teste a conexão no Supabase Dashboard

### Erro: "Migration failed"

```bash
# Resetar migrações (CUIDADO: apaga dados!)
npx prisma migrate reset

# Depois executar novamente
npm run prisma:migrate
npm run prisma:seed
```

### Erro: "Unique constraint violation"

- Já existem dados na base de dados
- Execute: `npx prisma migrate reset` para limpar tudo

### Performance lenta

- Verifique se está a usar a região Supabase mais próxima
- Adicione índices apropriados no schema
- Use `EXPLAIN ANALYZE` para queries SQL lentas

## ✅ Checklist de Setup

- [ ] Conta Supabase criada
- [ ] Projeto criado no Supabase
- [ ] `DATABASE_URL` configurada no `.env`
- [ ] `JWT_SECRET` e `ENCRYPTION_KEY` geradas
- [ ] Dependências instaladas (`npm install`)
- [ ] Cliente Prisma gerado (`npm run prisma:generate`)
- [ ] Migrações executadas (`npm run prisma:migrate`)
- [ ] Seed executado (`npm run prisma:seed`)
- [ ] Dados verificados no Prisma Studio
- [ ] Backend testado com `npm run start:dev`

---

🎉 **Pronto!** A sua base de dados está configurada e pronta para uso.

