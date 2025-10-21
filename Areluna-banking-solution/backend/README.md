# 🏦 LunaBotBank (LBB) - Backend

API Backend em NestJS para automatização bancária e integração com Revolut Business.

## 📋 Stack Tecnológica

- **Framework:** NestJS 11.x
- **Runtime:** Node.js 18+
- **Linguagem:** TypeScript
- **Base de Dados:** PostgreSQL via Supabase
- **ORM:** Prisma 6.x
- **Autenticação:** JWT + bcrypt
- **Porta:** 4000 (desenvolvimento)

## 🚀 Setup Rápido

### 1. Instalar Dependências
```bash
npm install
```

### 2. Configurar Base de Dados

Consulte a documentação completa: [docs/DATABASE_SETUP.md](./docs/DATABASE_SETUP.md)

**Resumo:**
```bash
# 1. Criar conta no Supabase: https://supabase.com
# 2. Criar projeto e obter DATABASE_URL
# 3. Criar ficheiro .env (ver docs/ENV_VARIABLES.md)
# 4. Executar migrações
npm run prisma:migrate

# 5. Popular com dados de exemplo
npm run prisma:seed
```

### 3. Configurar Variáveis de Ambiente

Crie um ficheiro `.env` na raiz:
```env
DATABASE_URL=postgresql://postgres:password@db.xxx.supabase.co:5432/postgres
PORT=4000
NODE_ENV=development
JWT_SECRET=sua-chave-secreta-jwt
ENCRYPTION_KEY=sua-chave-encriptacao-32bytes
```

Ver lista completa: [docs/ENV_VARIABLES.md](./docs/ENV_VARIABLES.md)

### 4. Executar em Desenvolvimento
```bash
npm run start:dev
```

Acesse: http://localhost:4000/health

## 📦 Scripts Disponíveis

### Desenvolvimento
```bash
# Modo watch
npm run start:dev

# Modo debug
npm run start:debug

# Produção
npm run start:prod
```

### Base de Dados (Prisma)
```bash
# Gerar cliente Prisma
npm run prisma:generate

# Criar migração
npm run prisma:migrate

# Aplicar migrações (produção)
npm run prisma:migrate:deploy

# Abrir Prisma Studio (GUI)
npm run prisma:studio

# Popular base de dados
npm run prisma:seed
```

### Testes
```bash
# Testes unitários
npm run test

# Watch mode
npm run test:watch

# E2E
npm run test:e2e

# Coverage
npm run test:cov
```

### Qualidade de Código
```bash
# Linting
npm run lint

# Formatação
npm run format
```

## 📁 Estrutura do Projeto

```
backend/
├── prisma/
│   ├── schema.prisma          # Schema da base de dados
│   ├── seed.ts                # Dados iniciais
│   └── migrations/            # Histórico de migrações
├── src/
│   ├── app.module.ts          # Módulo raiz
│   ├── app.controller.ts      # Controller principal
│   ├── app.service.ts         # Service principal
│   └── main.ts                # Bootstrap
├── test/                      # Testes E2E
├── docs/
│   ├── DATABASE_SETUP.md      # Setup da base de dados
│   ├── ENV_VARIABLES.md       # Variáveis de ambiente
│   └── PRISMA_GUIDE.md        # Guia de uso do Prisma
└── .env                       # Configuração (não commitar!)
```

## 📊 Base de Dados

### Schema Prisma

O projeto usa Prisma ORM com PostgreSQL. O schema inclui:

- **Autenticação:** `users`, `user_sessions`
- **Revolut:** `accounts`, `transactions`, `counterparties`, `revolut_tokens` ✅
- **Classificação:** `categories`, `payment_rules`
- **Gestão:** `payments`, `webhooks`, `webhook_logs`
- **Auditoria:** `audit_logs`

## 🔐 OAuth2 com Revolut Business

### Fluxo Implementado ✅

1. **Iniciar:** `GET /auth/revolut?userId=<ID>`
2. **Autorizar:** Usuário autoriza na Revolut
3. **Callback:** Tokens são salvos encriptados
4. **Usar API:** Endpoints protegidos com refresh automático

### Endpoints OAuth2

| Endpoint | Descrição |
|----------|-----------|
| `GET /auth/revolut` | Inicia OAuth2 |
| `GET /auth/revolut/callback` | Callback da Revolut |
| `GET /auth/revolut/status` | Status da conexão |
| `DELETE /auth/revolut/disconnect` | Desconectar |

### Endpoints Protegidos (requerem token Revolut)

| Endpoint | Descrição |
|----------|-----------|
| `GET /api/accounts` | Lista contas |
| `GET /api/accounts/:id` | Detalhes de conta |
| `GET /api/transactions` | Lista transações |
| `GET /api/transactions/local` | Transações locais (BD) |

**Documentação completa:** [docs/REVOLUT_OAUTH_GUIDE.md](./docs/REVOLUT_OAUTH_GUIDE.md)

### Utilizadores de Teste (após seed)

| Email | Password | Role |
|-------|----------|------|
| admin@areluna.pt | Password123! | ADMIN |
| financeiro@areluna.pt | Password123! | FINANCEIRO |
| operador@areluna.pt | Password123! | OPERADOR |

## 🔌 Endpoints da API

### Autenticação JWT ✅ (Públicos)
- `POST /auth/register` - Registrar usuário
- `POST /auth/login` - Login
- `POST /auth/refresh` - Renovar token
- `POST /auth/logout` - Logout (protegido)
- `GET /auth/me` - Info do usuário (protegido)
- `GET /auth/profile` - Perfil completo (protegido)

### Health Checks ✅ (Públicos)
- `GET /health` - Check básico
- `GET /health/database` - Check da BD
- `GET /health/detailed` - Check completo + stats

### Autenticação Revolut OAuth2 ✅ (Públicos)
- `GET /auth/revolut` - Iniciar OAuth2
- `GET /auth/revolut/callback` - Callback automático
- `GET /auth/revolut/status` - Status da conexão
- `DELETE /auth/revolut/disconnect` - Desconectar
- `GET /auth/revolut/refresh` - Forçar refresh

### API Protegida ✅ (Requer JWT)
- `GET /api/accounts` - Listar contas (+ sync)
- `GET /api/accounts/:id` - Detalhes de conta
- `GET /api/accounts/:id/balance` - Saldo
- `GET /api/transactions` - Listar transações (+ sync)
- `GET /api/transactions/local` - Transações BD local

### Futuros Endpoints

- `POST /api/payments` - Criar pagamento
- `POST /api/transfers` - Criar transferência
- `GET /api/exchange/rates` - Taxas de câmbio
- `POST /webhooks/revolut` - Webhook do Revolut

**Ver todos:** [docs/API_ENDPOINTS.md](./docs/API_ENDPOINTS.md)

## 📚 Documentação

### Setup & Configuração
- [Setup da Base de Dados](./docs/DATABASE_SETUP.md)
- [Variáveis de Ambiente](./ENV_TEMPLATE.md)
- [Guia de Uso do Prisma](./docs/PRISMA_GUIDE.md)
- [Comandos de Setup](./SETUP_COMMANDS.md)
- [Quick Start](./QUICK_START.md)

### Autenticação ⭐
- **[Guia JWT Auth](./docs/JWT_AUTH_GUIDE.md)** - Autenticação JWT
- [Setup JWT](./JWT_AUTH_SETUP.md) - Setup rápido em 3 passos
- **[Guia OAuth2 Revolut](./docs/REVOLUT_OAUTH_GUIDE.md)** - OAuth2 Revolut
- [Setup OAuth2](./REVOLUT_OAUTH_SETUP.md) - Setup em 5 passos

### API
- [Endpoints da API](./docs/API_ENDPOINTS.md)
- [Exemplos de Código](./docs/PRISMA_SERVICE_EXAMPLES.md)

### Base de Dados
- [Diagrama da BD](./docs/DATABASE_DIAGRAM.md)
- [Guia de Migrações](./docs/MIGRATION_GUIDE.md)

## 🛠️ Tecnologias

- [NestJS](https://nestjs.com/) - Framework backend
- [Passport.js](https://www.passportjs.org/) - Autenticação JWT
- [Prisma](https://www.prisma.io/) - ORM
- [PostgreSQL](https://www.postgresql.org/) - Base de dados
- [Supabase](https://supabase.com/) - Hosting PostgreSQL
- [bcrypt](https://www.npmjs.com/package/bcrypt) - Hash de passwords
- [jsonwebtoken](https://www.npmjs.com/package/jsonwebtoken) - JWT

## 🔒 Segurança

- ✅ **Autenticação JWT com Passport.js**
- ✅ **JwtAuthGuard aplicado globalmente**
- ✅ **Refresh tokens com revogação**
- ✅ Passwords com hash bcrypt (10 rounds)
- ✅ **Tokens Revolut encriptados com AES-256-CBC**
- ✅ **CSRF protection via state parameter (OAuth2)**
- ✅ **Refresh automático de tokens Revolut**
- ✅ Logs de auditoria para todas as ações críticas
- ⏳ Row Level Security no Supabase (recomendado)
- ⏳ 2FA opcional (planejado)

### Encriptação de Tokens

Todos os tokens OAuth2 são encriptados antes de salvar:

```typescript
// Antes de salvar
accessToken: "sk_sandbox_abc123..."

// Após encriptação (AES-256-CBC)
accessToken: "a1b2c3...iv...encrypted"
```

**Configuração obrigatória:**
```bash
# Gerar chave de 32 bytes (64 hex chars)
openssl rand -hex 32

# Adicionar ao .env
ENCRYPTION_KEY=<chave_gerada>
```

## 🚀 Deploy

### Railway / Render / Fly.io
```bash
# Build
npm run build

# Migrar base de dados
npm run prisma:migrate:deploy

# Start
npm run start:prod
```

### Docker (em breve)
```dockerfile
# Dockerfile a ser adicionado
```

## 📝 Licença

UNLICENSED - Propriedade do Grupo AreLuna
