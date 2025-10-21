# 🚀 Guia de Setup do Supabase - AreLuna Banking

## 📋 Passo-a-Passo Completo

### 1️⃣ **Criar Projeto no Supabase**

1. Acesse: https://supabase.com/dashboard
2. Clique em **"New Project"**
3. Configure:
   - **Name**: `areluna-banking`
   - **Database Password**: Crie uma senha forte (GUARDE BEM!)
   - **Region**: Escolha `Europe West (Ireland)` ou mais próximo
   - **Pricing Plan**: Free (suficiente para desenvolvimento)
4. Clique em **"Create new project"**
5. Aguarde 2-3 minutos enquanto o projeto é criado ⏳

---

### 2️⃣ **Executar Script SQL**

1. No dashboard do Supabase, vá em: **SQL Editor** (menu lateral)
2. Clique em **"New Query"**
3. Copie **TODO** o conteúdo do arquivo `supabase-setup.sql`
4. Cole no editor SQL
5. Clique em **"Run"** (ou pressione `Ctrl+Enter`)
6. Aguarde a execução (deve aparecer "Success" ✅)

**O que o script faz:**
- ✅ Cria 12 tabelas
- ✅ Cria enums (tipos personalizados)
- ✅ Cria índices para performance
- ✅ Cria triggers para updated_at
- ✅ Insere dados iniciais (admin + categorias)

---

### 3️⃣ **Verificar Tabelas Criadas**

No SQL Editor, execute:

```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
  AND table_type = 'BASE TABLE'
ORDER BY table_name;
```

**Deve retornar 12 tabelas:**
```
accounts
audit_logs
categories
counterparties
payment_rules
payments
revolut_tokens
transactions
user_sessions
users
webhook_logs
webhooks
```

---

### 4️⃣ **Obter DATABASE_URL**

1. No Supabase, vá em: **Settings** → **Database**
2. Seção **"Connection string"**
3. Selecione a aba **"Connection pooling"**
4. Mode: **Transaction**
5. Copie a URL que aparece:

```
postgresql://postgres.xxxxx:[YOUR-PASSWORD]@aws-0-eu-central-1.pooler.supabase.com:6543/postgres?pgbouncer=true
```

6. **Substitua `[YOUR-PASSWORD]`** pela senha que você criou no passo 1

---

### 5️⃣ **Configurar .env no Backend**

Crie o arquivo `backend/.env`:

```env
# DATABASE
DATABASE_URL=postgresql://postgres.xxxxx:SUA_SENHA@aws-0-eu-central-1.pooler.supabase.com:6543/postgres?pgbouncer=true

# JWT
JWT_SECRET=HhB3QDcKCWBbxbbDjH/qL28722cisXhmTUSHcS+/JPM=
JWT_EXPIRES_IN=1d
JWT_REFRESH_EXPIRES_IN=7d

# ENCRYPTION
ENCRYPTION_KEY=ff0059279079f636ac501ebc246fddedacdb5e727819705c693f39ff85331de4

# SERVER
PORT=4000
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000

# REVOLUT (Opcional)
REVOLUT_CLIENT_ID=seu-client-id
REVOLUT_CLIENT_SECRET=seu-secret
REVOLUT_REDIRECT_URI=http://localhost:4000/auth/revolut/callback
REVOLUT_API_BASE=https://sandbox-b2b.revolut.com/api/1.0
REVOLUT_AUTH_URL=https://sandbox-business.revolut.com
```

---

### 6️⃣ **Testar Conexão**

#### Opção A: Via Node.js
Crie um arquivo `test-connection.js`:

```javascript
const { Client } = require('pg');

const client = new Client({
  connectionString: process.env.DATABASE_URL,
});

async function testConnection() {
  try {
    await client.connect();
    console.log('✅ Conectado ao Supabase!');
    
    const result = await client.query('SELECT COUNT(*) FROM users');
    console.log('📊 Usuários no banco:', result.rows[0].count);
    
    await client.end();
  } catch (err) {
    console.error('❌ Erro:', err.message);
  }
}

testConnection();
```

Execute:
```bash
cd backend
npm install pg
node test-connection.js
```

#### Opção B: Via Prisma
```bash
cd backend
npm run prisma:generate
npm run prisma:db:pull  # Isso vai importar o schema do Supabase
```

#### Opção C: Via Supabase Dashboard
1. Vá em **Table Editor**
2. Selecione tabela `users`
3. Deve ver 1 registro (admin)

---

### 7️⃣ **Criar Usuário de Teste**

No SQL Editor, execute:

```sql
-- Criar usuário de teste
-- Senha: password123
INSERT INTO users (email, password_hash, first_name, last_name, role, status, email_verified)
VALUES (
  'teste@test.com',
  '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
  'Test',
  'User',
  'OPERADOR',
  'ACTIVE',
  true
);

-- Verificar
SELECT id, email, first_name, role FROM users;
```

**Credenciais de teste:**
- Email: `teste@test.com`
- Senha: `password123`

---

### 8️⃣ **Iniciar Backend**

```bash
cd backend
npm run start:dev
```

Deve aparecer:
```
[Nest] LOG [NestFactory] Starting Nest application...
[Nest] LOG [EncryptionService] ✅ EncryptionService inicializado
[Nest] LOG [JwtStrategy] ✅ JwtStrategy inicializada
[Nest] LOG [PrismaService] ✅ Prisma conectado à base de dados com sucesso
[Nest] LOG [NestApplication] Nest application successfully started +5ms
```

---

### 9️⃣ **Testar API**

#### Health Check:
```bash
curl http://localhost:4000/health
# Resposta: "ok"
```

#### Register:
```bash
curl -X POST http://localhost:4000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "novo@test.com",
    "password": "password123",
    "firstName": "Novo",
    "lastName": "Usuario"
  }'
```

#### Login:
```bash
curl -X POST http://localhost:4000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "teste@test.com",
    "password": "password123"
  }'
```

---

### 🔟 **Explorar Dados no Supabase**

1. **Table Editor**: Ver e editar dados manualmente
2. **SQL Editor**: Executar queries SQL
3. **Database**: Ver estrutura e relacionamentos

---

## 📊 Estrutura Criada

### Tabelas (12):
```
users              → Utilizadores do sistema
user_sessions      → Sessões JWT (refresh tokens)
revolut_tokens     → Tokens OAuth2 Revolut
accounts           → Contas bancárias
transactions       → Transações
categories         → Categorias de classificação
counterparties     → Beneficiários/Remetentes
payment_rules      → Regras de classificação automática
payments           → Pagamentos agendados
webhooks           → Webhooks configurados
webhook_logs       → Log de webhooks
audit_logs         → Log de auditoria
```

### Enums (9):
```
user_role           → ADMIN, FINANCEIRO, OPERADOR
user_status         → ACTIVE, INACTIVE, SUSPENDED
account_state       → active, inactive, closed
transaction_type    → transfer, payment, card_payment, etc.
transaction_state   → pending, completed, declined, failed, reverted
category_type       → INCOME, EXPENSE, TRANSFER
rule_match_type     → CONTAINS, EQUALS, STARTS_WITH, ENDS_WITH, REGEX
payment_status      → pending, processing, completed, failed, cancelled
webhook_status      → active, inactive, failed
audit_action        → CREATE, UPDATE, DELETE, LOGIN, LOGOUT
```

---

## 🔒 Segurança no Supabase

### Habilitar Row Level Security (RLS):

```sql
-- Habilitar RLS em todas as tabelas
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE revolut_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
-- ... etc

-- Exemplo de política: usuários só veem seus próprios dados
CREATE POLICY "Users can view their own data"
  ON accounts FOR SELECT
  USING (auth.uid()::text = user_id::text);

CREATE POLICY "Users can insert their own data"
  ON accounts FOR INSERT
  WITH CHECK (auth.uid()::text = user_id::text);
```

**⚠️ IMPORTANTE**: Por enquanto, deixe RLS desabilitado para desenvolvimento!

---

## 🐛 Resolução de Problemas

### Erro: "permission denied for schema public"
**Solução**: Execute no SQL Editor:
```sql
GRANT ALL ON SCHEMA public TO postgres;
GRANT ALL ON ALL TABLES IN SCHEMA public TO postgres;
```

### Erro: "relation already exists"
**Solução**: Tabelas já foram criadas. Pule para passo 4.

### Erro: "password authentication failed"
**Solução**: Verifique se a senha no DATABASE_URL está correta.

### Erro: "Connection timeout"
**Solução**: 
1. Verifique se o projeto Supabase está ativo
2. Verifique sua conexão de internet
3. Tente usar Direct Connection ao invés de Pooling

---

## ✅ Checklist Final

- [ ] Projeto Supabase criado
- [ ] Script SQL executado com sucesso
- [ ] 12 tabelas criadas
- [ ] DATABASE_URL obtida
- [ ] `.env` configurado no backend
- [ ] Conexão testada e funcionando
- [ ] Usuário de teste criado
- [ ] Backend iniciado sem erros
- [ ] Endpoints testados com sucesso
- [ ] Dados visíveis no Table Editor

---

## 🎯 Próximos Passos

1. ✅ **Banco configurado no Supabase**
2. ⏳ Executar `npm run prisma:db:pull` para sincronizar schema
3. ⏳ Testar todos os endpoints JWT
4. ⏳ Implementar OAuth2 Revolut
5. ⏳ Criar dashboard frontend

---

**Tempo estimado:** 10-15 minutos  
**Dificuldade:** ⭐⭐☆☆☆

🎉 **Pronto! Seu banco de dados está configurado e funcional!**

