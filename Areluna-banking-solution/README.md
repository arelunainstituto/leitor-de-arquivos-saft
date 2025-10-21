# LunaBotBank (LBB)

Automatização de lançamentos bancários e operação integrada com Revolut Business.

## Stack
- Frontend: Next.js 15 (App Router) + React + Tailwind CSS
- Backend: NestJS (Node.js) + TypeScript + Prisma ORM
- Banco de dados: PostgreSQL via Supabase ✅ **Configurado**
- Infra: Vercel (front) + Railway/Azure Container Apps (back)
- IA: GPT-4o (categorização, reconciliação, previsão)

## Estrutura
```
areluna-banking-solution/
├── frontend/   # Next.js + Tailwind
└── backend/    # NestJS API
```

## Desenvolvimento local
Prerequisitos: Node.js LTS (>= 18) e npm.

1. Frontend
   - Instalar deps: `cd frontend && npm install`
   - Variáveis: `frontend/.env.local`
     - `NEXT_PUBLIC_BACKEND_URL=http://localhost:4000`
   - Rodar: `npm run dev`
   - Acessar: http://localhost:3000

2. Backend
   - Instalar deps: `cd backend && npm install`
   - Configurar BD: Ver [backend/SETUP_COMMANDS.md](backend/SETUP_COMMANDS.md)
   - Quick start:
     ```bash
     cp .env.example .env         # Configurar DATABASE_URL
     npm run prisma:migrate       # Criar tabelas
     npm run prisma:seed          # Popular dados
     npm run start:dev            # Iniciar servidor
     ```
   - Healthcheck: http://localhost:4000/health (retorna `ok`)
   - DB Health: http://localhost:4000/health/database
   - Prisma Studio: `npm run prisma:studio` (http://localhost:5555)

## Funcionalidades Implementadas

### Frontend ✅
- Dashboard completo com UI para todas as features
- Páginas Revolut: Accounts, Transactions, Payments, Transfers, Exchange, Cards, etc.
- Mock Service Worker (MSW) para desenvolvimento
- React Query para gestão de estado
- Status de backend no header (consulta `/health`)

### Backend ✅
- **Autenticação JWT completa** com Passport.js:
  - Register, Login, Logout
  - Access e Refresh tokens
  - JwtAuthGuard global
  - Decorators (`@GetUser()`, `@Public()`)
- **Base de dados completa** com Prisma ORM
- **12 tabelas** configuradas:
  - Autenticação: `users`, `user_sessions`, `revolut_tokens`
  - Revolut: `accounts`, `transactions`, `counterparties`
  - Classificação: `categories`, `payment_rules`
  - Gestão: `payments`, `webhooks`, `webhook_logs`
  - Auditoria: `audit_logs`
- **OAuth2 Revolut** implementado:
  - Fluxo completo de autorização
  - Tokens encriptados (AES-256-CBC)
  - Refresh automático
  - Guards e decorators
- **API Protegida por JWT:**
  - `/api/accounts` - Listar e sincronizar contas
  - `/api/transactions` - Listar e sincronizar transações
- **Health checks** com estatísticas da BD
- **Seed com dados de exemplo** (3 users, 3 contas, 6 transações)
- **PrismaService** global e injetável

## Roadmap (próximos passos)
1. Autenticação & Gestão de Utilizadores
   - Integração com Supabase Auth (e-mail + 2FA opcional).
   - Perfis e papéis (admin, financeiro, operador), controle fino de permissões.
   - Logs de auditoria (todas as ações relevantes).

2. ~~Banco de Dados (Supabase/Postgres)~~ ✅ **CONCLUÍDO**
   - ✅ 12 tabelas implementadas com Prisma
   - ✅ Índices otimizados para performance
   - ✅ Migrações versionadas
   - ✅ Seed com dados de exemplo
   - 📚 Docs: [backend/docs/DATABASE_SETUP.md](backend/docs/DATABASE_SETUP.md)

2.5. ~~OAuth2 Revolut~~ ✅ **CONCLUÍDO**
   - ✅ Fluxo OAuth2 completo
   - ✅ Armazenamento seguro de tokens (encriptados)
   - ✅ Refresh automático de tokens
   - ✅ Guards para proteger rotas
   - ✅ Endpoints de contas e transações
   - 📚 Docs: [backend/docs/REVOLUT_OAUTH_GUIDE.md](backend/docs/REVOLUT_OAUTH_GUIDE.md)

3. Integração Revolut Business (OAuth2 + Webhooks)
   - ✅ Backend: rotas `/auth/revolut` e `/auth/revolut/callback`
   - ✅ Armazenar tokens com encrypt-at-rest (AES-256-CBC)
   - ✅ Serviços implementados:
     - ✅ Saldos de contas (sync com BD)
     - ✅ Transações (entradas/saídas) com metadados
     - ⏳ Pagamentos via API (planejado)
     - ⏳ Transferências via API (planejado)
     - ⏳ Câmbio com cotação em tempo real (planejado)
   - ⏳ Webhooks: `/webhooks/revolut` para eventos (planejado)

4. Automação de Classificação & Regras
   - Motor de regras: "Se o IBAN do remetente for X, classificar como Receita de Cliente Suíço"; "Pagamentos à Vodafone = Telecomunicações".
   - Classificação com IA baseada em histórico (fallback para regras).

5. Conciliação Bancária Automatizada
   - Integração com ERP/faturação (API/SAF-T) para cruzar recebimentos previstos vs realizados.
   - Marcação automática de faturas pagas/pendentes e identificação de discrepâncias.

6. Relatórios & Dashboards
   - Fluxo de caixa projetado (forecast), entradas/saídas por categoria, comparação M/M.
   - Exportação: Excel, PDF, envio por e-mail.
   - Balancetes e mapas mensais compatíveis com contabilidade.

7. Notificações & Alertas
   - Slack, e-mail, WhatsApp (via API): pendências de aprovação, entradas relevantes, saldo baixo, variação cambial.

8. Segurança
   - Criptografia em trânsito e repouso.
   - Segredos via variáveis de ambiente.
   - Controles de acesso granulares.

## Convenções
- Frontend em `src/app` com componentes em `src/components`.
- Backend expõe `GET /health` e futuramente endpoints versionados (`/api/v1`).
- Commits e PRs com descrição clara; testes unitários/e2e no backend (Nest).

## Integrações futuras
- ERPs/CRMs: Zoho, Odoo, PHC, Moloni, Sage.
- E-commerce: Shopify, WooCommerce.
- Pagamentos: Stripe, PayPal.
- Autoridade Tributária: SAF-T/API.
- Contabilidade externa: exportação padronizada de dados contábeis.

## Como contribuir
- Abrir issues para features/bugs.
- Propor PRs com escopo limitado e testes.

## 📚 Documentação

### Backend
**Setup:**
- [SETUP_COMMANDS.md](backend/SETUP_COMMANDS.md) - Comandos de setup completo
- [QUICK_START.md](backend/QUICK_START.md) - Setup em 10 minutos
- [ENV_TEMPLATE.md](backend/ENV_TEMPLATE.md) - Variáveis de ambiente

**OAuth2 Revolut:** ⭐
- [REVOLUT_OAUTH_SETUP.md](backend/REVOLUT_OAUTH_SETUP.md) - Setup OAuth2 em 5 passos
- [REVOLUT_OAUTH_GUIDE.md](backend/docs/REVOLUT_OAUTH_GUIDE.md) - Guia completo
- [API_ENDPOINTS.md](backend/docs/API_ENDPOINTS.md) - Todos os endpoints

**Base de Dados:**
- [DATABASE_SETUP.md](backend/docs/DATABASE_SETUP.md) - Guia detalhado da BD
- [DATABASE_DIAGRAM.md](backend/docs/DATABASE_DIAGRAM.md) - Diagrama da BD
- [MIGRATION_GUIDE.md](backend/docs/MIGRATION_GUIDE.md) - Gestão de migrações
- [PRISMA_GUIDE.md](backend/docs/PRISMA_GUIDE.md) - Como usar Prisma
- [PRISMA_SERVICE_EXAMPLES.md](backend/docs/PRISMA_SERVICE_EXAMPLES.md) - Exemplos de código

### Frontend
- [README.md](frontend/README.md) - Setup e testes
- [API_SETUP.md](frontend/docs/API_SETUP.md) - Configuração de APIs

---

## 🎯 Estado Atual

### ✅ Completo
- Frontend UI com todas as páginas
- Base de dados PostgreSQL com Prisma (12 tabelas)
- Seed com dados de exemplo
- **Autenticação JWT completa (register, login, logout)**
- **JwtAuthGuard global com Passport.js**
- **OAuth2 Revolut implementado**
- **Tokens encriptados (AES-256-CBC)**
- **Refresh automático de tokens**
- **Endpoints protegidos por JWT**
- Health checks funcionais
- Documentação completa

### 🚧 Em Desenvolvimento
- Endpoints de pagamentos e transferências
- Sistema de webhooks Revolut
- Motor de regras de classificação
- Integração frontend com JWT

### 📋 Próximos Passos
1. Integrar frontend com JWT (login/register)
2. Criar endpoints de pagamentos (POST /api/payments)
3. Criar endpoints de transferências (POST /api/transfers)
4. Implementar webhooks Revolut (POST /webhooks/revolut)
5. Motor de regras de classificação automática
6. Dashboard analytics com gráficos
7. Role-based access control (RBAC)

---

**Estado da Base de Dados:** ✅ Pronta para uso  
**Última atualização:** Outubro 2024