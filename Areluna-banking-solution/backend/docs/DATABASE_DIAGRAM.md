# 📊 Diagrama da Base de Dados - LunaBotBank

Este documento apresenta a estrutura da base de dados do sistema LunaBotBank.

## 🗂️ Visão Geral

O sistema está organizado em 6 áreas principais:

1. **Autenticação** - Gestão de utilizadores e sessões
2. **Revolut** - Contas, transações e tokens OAuth
3. **Contrapartes** - Destinatários e remetentes
4. **Classificação** - Categorias e regras automáticas
5. **Pagamentos** - Gestão de pagamentos manuais
6. **Webhooks** - Integração de eventos
7. **Auditoria** - Logs de ações do sistema

## 📐 Diagrama Relacional

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                          AUTENTICAÇÃO & UTILIZADORES                         │
└─────────────────────────────────────────────────────────────────────────────┘

    ┌──────────────────────┐
    │       users          │
    │──────────────────────│
    │ id (PK)              │
    │ email (unique)       │
    │ passwordHash         │
    │ firstName            │
    │ lastName             │
    │ role (enum)          │
    │ status (enum)        │
    │ emailVerified        │
    │ twoFactorEnabled     │
    │ createdAt            │
    │ updatedAt            │
    └──────────────────────┘
            │
            ├─────────────────────────┐
            │                         │
            ▼                         ▼
    ┌──────────────────┐      ┌──────────────────┐
    │  user_sessions   │      │  revolut_tokens  │
    │──────────────────│      │──────────────────│
    │ id (PK)          │      │ id (PK)          │
    │ userId (FK)      │      │ userId (FK)      │
    │ token            │      │ accessToken      │
    │ expiresAt        │      │ refreshToken     │
    │ ipAddress        │      │ expiresAt        │
    │ userAgent        │      │ scope[]          │
    └──────────────────┘      └──────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│                        CONTAS & TRANSAÇÕES (REVOLUT)                         │
└─────────────────────────────────────────────────────────────────────────────┘

    ┌──────────────────────────┐
    │       accounts           │
    │──────────────────────────│
    │ id (PK)                  │
    │ revolutAccountId (unique)│
    │ name                     │
    │ balance (decimal)        │
    │ currency                 │
    │ state (enum)             │
    │ iban                     │
    │ bic                      │
    │ lastSyncAt               │
    └──────────────────────────┘
            │
            │ 1:N
            ▼
    ┌──────────────────────────┐
    │     transactions         │
    │──────────────────────────│
    │ id (PK)                  │
    │ revolutTransactionId     │
    │ accountId (FK)           │
    │ counterpartyId (FK)      │◄─────┐
    │ categoryId (FK)          │      │
    │ type (enum)              │      │
    │ state (enum)             │      │
    │ amount                   │      │
    │ currency                 │      │
    │ description              │      │
    │ isReconciled             │      │
    │ createdDate              │      │
    └──────────────────────────┘      │
            │                          │
            │                          │
    ┌──────────────────────────┐      │
    │    counterparties        │──────┘
    │──────────────────────────│
    │ id (PK)                  │
    │ revolutCounterpartyId    │
    │ name                     │
    │ type (enum)              │
    │ email                    │
    │ iban                     │
    │ taxId                    │
    └──────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│                       CATEGORIAS & CLASSIFICAÇÃO                             │
└─────────────────────────────────────────────────────────────────────────────┘

    ┌──────────────────────┐
    │     categories       │
    │──────────────────────│
    │ id (PK)              │
    │ name                 │
    │ type (enum)          │
    │ parentId (FK) ───┐   │
    │ color                │   │
    │ icon                 │   │
    │ isActive             │   │
    └──────────────────────┘   │
            │                  │
            │ Self-referencing │
            └──────────────────┘
            │
            │ 1:N
            ▼
    ┌──────────────────────┐
    │   payment_rules      │
    │──────────────────────│
    │ id (PK)              │
    │ name                 │
    │ categoryId (FK)      │
    │ matchField           │
    │ matchType (enum)     │
    │ matchValue           │
    │ autoReconcile        │
    │ priority             │
    └──────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│                              PAGAMENTOS                                      │
└─────────────────────────────────────────────────────────────────────────────┘

    ┌──────────────────────┐
    │      payments        │
    │──────────────────────│
    │ id (PK)              │
    │ revolutPaymentId     │
    │ accountId (FK) ──────┼──► accounts
    │ counterpartyId (FK) ─┼──► counterparties
    │ amount               │
    │ currency             │
    │ state (enum)         │
    │ requiresApproval     │
    │ approvedBy           │
    │ scheduledFor         │
    └──────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│                            WEBHOOKS & EVENTOS                                │
└─────────────────────────────────────────────────────────────────────────────┘

    ┌──────────────────────┐
    │      webhooks        │
    │──────────────────────│
    │ id (PK)              │
    │ revolutWebhookId     │
    │ url                  │
    │ events[] (enum)      │
    │ status (enum)        │
    │ secret               │
    └──────────────────────┘
            │
            │ 1:N
            ▼
    ┌──────────────────────┐
    │   webhook_logs       │
    │──────────────────────│
    │ id (PK)              │
    │ webhookId (FK)       │
    │ eventType            │
    │ payload (json)       │
    │ success              │
    │ receivedAt           │
    └──────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│                              AUDITORIA                                       │
└─────────────────────────────────────────────────────────────────────────────┘

    ┌──────────────────────┐
    │     audit_logs       │
    │──────────────────────│
    │ id (PK)              │
    │ userId (FK) ─────────┼──► users
    │ action (enum)        │
    │ entityType           │
    │ entityId             │
    │ changes (json)       │
    │ ipAddress            │
    │ createdAt            │
    └──────────────────────┘
```

## 📋 Tabelas Detalhadas

### 1️⃣ Autenticação

#### `users`
**Utilizadores do sistema**
- Roles: ADMIN, FINANCEIRO, OPERADOR, VISUALIZADOR
- Status: ACTIVE, INACTIVE, SUSPENDED, PENDING_VERIFICATION
- Suporte 2FA opcional

#### `user_sessions`
**Sessões ativas dos utilizadores**
- Token de sessão único
- Rastreamento de IP e User-Agent
- Expiração automática

#### `revolut_tokens`
**Tokens OAuth do Revolut**
- Access e Refresh tokens (encriptados)
- Scopes de permissão
- Renovação automática

---

### 2️⃣ Revolut

#### `accounts`
**Contas bancárias Revolut**
- Múltiplas moedas (EUR, USD, GBP, etc.)
- Saldo em tempo real
- IBAN/BIC quando disponível

#### `transactions`
**Transações bancárias**
- Tipos: CARD_PAYMENT, TRANSFER, EXCHANGE, FEE, etc.
- Estados: PENDING, COMPLETED, DECLINED, FAILED
- Ligação a contrapartes e categorias
- Flag de reconciliação

#### `counterparties`
**Contrapartes (destinatários/remetentes)**
- Indivíduos ou empresas
- Dados de contacto e bancários
- NIF/Tax ID

---

### 3️⃣ Classificação

#### `categories`
**Categorias de transações**
- Hierarquia (parent-child)
- Tipos: INCOME, EXPENSE, TRANSFER
- Cor e ícone para UI

#### `payment_rules`
**Regras de classificação automática**
- Match types: EXACT, CONTAINS, STARTS_WITH, ENDS_WITH, REGEX
- Prioridade de execução
- Auto-reconciliação opcional

---

### 4️⃣ Pagamentos

#### `payments`
**Pagamentos manuais via API**
- Estados: CREATED, PENDING, COMPLETED, DECLINED
- Fluxo de aprovação
- Agendamento

---

### 5️⃣ Webhooks

#### `webhooks`
**Configuração de webhooks**
- URLs de callback
- Eventos subscritos
- Secret para validação

#### `webhook_logs`
**Logs de eventos recebidos**
- Payload completo
- Status de processamento
- Debugging

---

### 6️⃣ Auditoria

#### `audit_logs`
**Logs de ações do sistema**
- Todas as ações críticas
- Before/After values
- IP e User-Agent

---

## 🔗 Relações Principais

| De | Para | Tipo | Descrição |
|----|------|------|-----------|
| users | user_sessions | 1:N | Um user tem várias sessões |
| users | revolut_tokens | 1:N | Um user tem vários tokens |
| users | audit_logs | 1:N | Um user gera vários logs |
| accounts | transactions | 1:N | Uma conta tem várias transações |
| accounts | payments | 1:N | Uma conta faz vários pagamentos |
| counterparties | transactions | 1:N | Uma contraparte está em várias transações |
| counterparties | payments | 1:N | Uma contraparte recebe vários pagamentos |
| categories | transactions | 1:N | Uma categoria tem várias transações |
| categories | payment_rules | 1:N | Uma categoria tem várias regras |
| categories | categories | 1:N | Hierarquia de categorias |
| webhooks | webhook_logs | 1:N | Um webhook gera vários logs |

---

## 📊 Índices Principais

### Performance Crítica
```sql
-- Transações
CREATE INDEX idx_transactions_account ON transactions(accountId);
CREATE INDEX idx_transactions_date ON transactions(createdDate);
CREATE INDEX idx_transactions_state ON transactions(state);
CREATE INDEX idx_transactions_reconciled ON transactions(isReconciled);

-- Utilizadores
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_status ON users(status);

-- Sessões
CREATE INDEX idx_sessions_token ON user_sessions(token);
CREATE INDEX idx_sessions_expires ON user_sessions(expiresAt);

-- Auditoria
CREATE INDEX idx_audit_user ON audit_logs(userId);
CREATE INDEX idx_audit_date ON audit_logs(createdAt);
CREATE INDEX idx_audit_entity ON audit_logs(entityType, entityId);
```

---

## 🔐 Segurança

### Dados Encriptados
- `users.passwordHash` - bcrypt (10 rounds)
- `revolut_tokens.accessToken` - AES-256-CBC
- `revolut_tokens.refreshToken` - AES-256-CBC
- `users.twoFactorSecret` - Encriptado

### Row Level Security (RLS)
Para produção, implementar no Supabase:

```sql
-- Exemplo: Users só veem seus próprios dados
ALTER TABLE revolut_tokens ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users see own tokens"
ON revolut_tokens FOR SELECT
USING (auth.uid() = user_id);
```

---

## 📈 Estatísticas Estimadas

Para 1 ano de operação (empresa média):

| Tabela | Registos Estimados | Tamanho |
|--------|-------------------|---------|
| users | 10-50 | < 1 MB |
| transactions | 50,000-100,000 | 50-100 MB |
| audit_logs | 100,000-500,000 | 100-500 MB |
| webhook_logs | 50,000-100,000 | 50-100 MB |
| categories | 20-50 | < 1 MB |
| accounts | 5-20 | < 1 MB |
| counterparties | 100-500 | < 5 MB |

**Total estimado:** 300-800 MB/ano

---

## 🔄 Migrações Futuras

### Planejadas

1. **Invoices/Faturas**
   - Tabela `invoices` com ligação a `transactions`
   - Auto-matching de pagamentos

2. **Notificações**
   - Tabela `notifications` para alertas
   - Preferências por utilizador

3. **Documentos**
   - Tabela `documents` para anexos
   - Upload para Supabase Storage

4. **Aprovações Multi-nível**
   - Tabela `approval_workflows`
   - Estados de aprovação

---

## 📚 Ferramentas de Visualização

### Prisma Studio
```bash
npm run prisma:studio
```
Interface visual em: http://localhost:5555

### Supabase Dashboard
- Table Editor
- SQL Editor
- Database Webhooks

### DbDiagram.io
Schema exportável para: https://dbdiagram.io

---

## 🆘 Manutenção

### Backup
```bash
# Via Supabase Dashboard
# Settings → Database → Backups
```

### Limpeza de Dados Antigos
```sql
-- Limpar logs de webhook > 90 dias
DELETE FROM webhook_logs 
WHERE receivedAt < NOW() - INTERVAL '90 days';

-- Limpar sessões expiradas
DELETE FROM user_sessions 
WHERE expiresAt < NOW();
```

---

**Última atualização:** Outubro 2024  
**Versão do Schema:** 1.0.0

