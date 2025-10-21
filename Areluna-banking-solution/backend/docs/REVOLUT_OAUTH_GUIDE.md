# 🔐 Guia de Autenticação OAuth2 com Revolut Business

Este guia explica como implementar e usar o fluxo OAuth2 com a Revolut Business API.

## 📋 Pré-requisitos

1. **Conta Revolut Business** (Sandbox ou Produção)
2. **Credenciais OAuth2:**
   - Client ID
   - Client Secret
   - Redirect URI configurada

### Obter Credenciais

1. Aceda ao [Revolut Developer Portal](https://developer.revolut.com/portal/)
2. Crie uma aplicação OAuth
3. Configure o Redirect URI: `http://localhost:4000/auth/revolut/callback`
4. Copie Client ID e Client Secret

## 🔧 Configuração

### 1. Variáveis de Ambiente

Edite `.env`:

```env
# Encryption (OBRIGATÓRIO)
ENCRYPTION_KEY=0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef

# Revolut OAuth2
REVOLUT_CLIENT_ID=seu-client-id-aqui
REVOLUT_CLIENT_SECRET=seu-client-secret-aqui
REVOLUT_REDIRECT_URI=http://localhost:4000/auth/revolut/callback

# Ambiente (Sandbox ou Produção)
REVOLUT_API_BASE=https://sandbox-b2b.revolut.com/api/1.0
REVOLUT_AUTH_URL=https://sandbox-business.revolut.com
```

**Gerar ENCRYPTION_KEY:**
```bash
openssl rand -hex 32
```

### 2. Configurar Redirect URI no Revolut

No portal de developers da Revolut:
- Adicione `http://localhost:4000/auth/revolut/callback` como Redirect URI permitida
- Para produção, adicione também `https://seu-dominio.com/auth/revolut/callback`

## 🚀 Fluxo OAuth2

### Passo 1: Iniciar Autorização

**Frontend faz redirect para:**
```
GET /auth/revolut?userId=<USER_ID>
```

**Exemplo:**
```typescript
// No seu frontend React/Next.js
const connectRevolut = async () => {
  const userId = 'user_123'; // ID do usuário logado
  window.location.href = `http://localhost:4000/auth/revolut?userId=${userId}`;
};
```

**O que acontece:**
1. Backend valida que o user existe
2. Gera `state` para CSRF protection
3. Redireciona para consent screen da Revolut

### Passo 2: Usuário Autoriza na Revolut

O usuário vê a tela da Revolut e:
1. Faz login (se necessário)
2. Autoriza acesso à aplicação
3. É redirecionado de volta para o callback

### Passo 3: Callback Automático

**Revolut redireciona para:**
```
GET /auth/revolut/callback?code=<AUTH_CODE>&state=<STATE>
```

**O que acontece:**
1. Backend valida o `state`
2. Troca o `code` pelo `access_token` e `refresh_token`
3. **Encripta tokens** com AES-256-CBC
4. Salva na tabela `revolut_tokens`
5. Redireciona para dashboard com sucesso

### Passo 4: Usar API Protegida

Agora o usuário pode acessar endpoints protegidos:

```bash
# Listar contas
curl -H "X-User-Id: user_123" http://localhost:4000/api/accounts

# Listar transações
curl -H "X-User-Id: user_123" http://localhost:4000/api/transactions
```

## 🛡️ Segurança

### Tokens Encriptados

Os tokens são encriptados antes de salvar:

```typescript
// Antes de salvar
accessToken: "sk_sandbox_abc123..."

// Após encriptação
accessToken: "a1b2c3d4e5f6...iv...encrypted_data"
```

### Refresh Automático

O sistema automaticamente renova tokens expirados:

```typescript
// Quando token expira em < 5 minutos
// RevolutAuthService faz refresh automático
const validToken = await revolutAuth.getValidToken(userId);
```

### CSRF Protection

O parâmetro `state` protege contra ataques CSRF:

```typescript
// Format: userId:timestamp:randomString (base64)
state: "dXNlcl8xMjM6MTY5ODc2NTQzMjoxYWJjZGVm"
```

## 📡 Endpoints Disponíveis

### Autenticação

| Endpoint | Método | Descrição |
|----------|--------|-----------|
| `/auth/revolut` | GET | Inicia OAuth2 flow |
| `/auth/revolut/callback` | GET | Callback da Revolut |
| `/auth/revolut/status` | GET | Verifica status da conexão |
| `/auth/revolut/disconnect` | DELETE | Revoga acesso |
| `/auth/revolut/refresh` | GET | Força refresh do token |

### API Protegida (requer token válido)

| Endpoint | Método | Descrição |
|----------|--------|-----------|
| `/api/accounts` | GET | Lista contas |
| `/api/accounts/:id` | GET | Detalhes de conta |
| `/api/accounts/:id/balance` | GET | Saldo de conta |
| `/api/transactions` | GET | Lista transações |
| `/api/transactions/local` | GET | Transações locais (BD) |

## 💻 Exemplos de Uso

### 1. Conectar Revolut

```typescript
// Frontend
const handleConnect = () => {
  const userId = getCurrentUserId();
  window.location.href = `${API_URL}/auth/revolut?userId=${userId}`;
};

// Após callback, usuário é redirecionado para:
// /dashboard/revolut?success=true&message=connected
```

### 2. Verificar Status da Conexão

```typescript
const checkConnection = async (userId: string) => {
  const response = await fetch(
    `${API_URL}/auth/revolut/status?userId=${userId}`
  );
  
  const data = await response.json();
  // { connected: true, token: { expiresAt, scope, ... } }
  
  return data.connected;
};
```

### 3. Listar Contas

```typescript
const getAccounts = async (userId: string) => {
  const response = await fetch(`${API_URL}/api/accounts`, {
    headers: {
      'X-User-Id': userId,
    },
  });
  
  const data = await response.json();
  // { success: true, data: [...accounts], syncedAt: "..." }
  
  return data.data;
};
```

### 4. Listar Transações

```typescript
const getTransactions = async (userId: string, filters?: {
  from?: string;
  to?: string;
  type?: string;
}) => {
  const params = new URLSearchParams();
  if (filters?.from) params.append('from', filters.from);
  if (filters?.to) params.append('to', filters.to);
  if (filters?.type) params.append('type', filters.type);
  
  const response = await fetch(
    `${API_URL}/api/transactions?${params.toString()}`,
    {
      headers: { 'X-User-Id': userId },
    }
  );
  
  return await response.json();
};
```

### 5. Desconectar

```typescript
const disconnectRevolut = async (userId: string) => {
  const response = await fetch(
    `${API_URL}/auth/revolut/disconnect?userId=${userId}`,
    { method: 'DELETE' }
  );
  
  return await response.json();
};
```

## 🔄 Sincronização de Dados

### Contas

Quando `/api/accounts` é chamado:
1. Busca contas da API Revolut
2. Sincroniza com tabela `accounts` local
3. Atualiza `lastSyncAt`

### Transações

Quando `/api/transactions` é chamado:
1. Busca transações da API Revolut
2. Sincroniza com tabela `transactions` local
3. Retorna dados + contador de sincronização

**Buscar apenas do BD local (sem API call):**
```bash
GET /api/transactions/local?limit=50&offset=0
```

## 🛠️ Guards e Decorators

### RevolutAuthGuard

Protege rotas que precisam de token Revolut:

```typescript
@Controller('api/accounts')
@UseGuards(RevolutAuthGuard) // 👈 Protege todas as rotas
export class AccountsController {
  @Get()
  listAccounts(@RevolutToken() token: string) {
    // token é injetado automaticamente
  }
}
```

### Decorators Disponíveis

```typescript
// Injeta o access token
@RevolutToken() token: string

// Injeta o userId
@CurrentUserId() userId: string

// Injeta informações do usuário
@CurrentUser() user: any
```

### RevolutTokenInterceptor

Adiciona helper para fazer requests:

```typescript
@UseInterceptors(RevolutTokenInterceptor)
export class MyController {
  @Get()
  async getData(@Req() req: Request) {
    // Helper adicionado pelo interceptor
    const data = await req.makeRevolutRequest('/accounts');
    return data;
  }
}
```

## 📊 Tabela revolut_tokens

Schema da tabela que armazena tokens:

```sql
CREATE TABLE revolut_tokens (
  id                TEXT PRIMARY KEY,
  user_id           TEXT NOT NULL,
  access_token      TEXT NOT NULL,      -- Encriptado
  refresh_token     TEXT,               -- Encriptado
  token_type        TEXT DEFAULT 'Bearer',
  expires_at        TIMESTAMP NOT NULL,
  scope             TEXT[],
  revolut_user_id   TEXT,
  created_at        TIMESTAMP DEFAULT NOW(),
  updated_at        TIMESTAMP DEFAULT NOW(),
  
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

## ⚠️ Troubleshooting

### Erro: "ENCRYPTION_KEY não configurada"

```bash
# Gerar chave
openssl rand -hex 32

# Adicionar ao .env
ENCRYPTION_KEY=<chave_gerada>
```

### Erro: "Invalid redirect URI"

Verifique se o redirect URI no `.env` corresponde ao configurado no portal Revolut.

### Erro: "Token expirado e sem refresh token"

O refresh token não foi salvo. Reconectar:
```bash
# Desconectar
curl -X DELETE "http://localhost:4000/auth/revolut/disconnect?userId=<ID>"

# Conectar novamente
# Abrir: http://localhost:4000/auth/revolut?userId=<ID>
```

### Erro: "Usuário não conectado à Revolut"

O usuário precisa fazer o fluxo OAuth2 primeiro:
```
GET /auth/revolut?userId=<USER_ID>
```

## 🧪 Testar Localmente

### 1. Iniciar Backend

```bash
cd backend
npm run start:dev
```

### 2. Conectar Revolut

Abra no browser:
```
http://localhost:4000/auth/revolut?userId=<USER_ID_DO_SEED>
```

Use um dos users do seed:
- `clxxx...` (ID do admin)
- Ou crie um user novo primeiro

### 3. Autorizar na Revolut

1. Faça login no sandbox Revolut
2. Autorize a aplicação
3. Será redirecionado de volta

### 4. Testar Endpoints

```bash
# Obter userId do seed
USER_ID="clxxx..." # Copiar do Prisma Studio

# Verificar status
curl "http://localhost:4000/auth/revolut/status?userId=$USER_ID"

# Listar contas
curl -H "X-User-Id: $USER_ID" http://localhost:4000/api/accounts

# Listar transações
curl -H "X-User-Id: $USER_ID" http://localhost:4000/api/transactions
```

## 📚 Recursos

- [Revolut Business API Docs](https://developer.revolut.com/docs/business)
- [OAuth 2.0 Spec](https://oauth.net/2/)
- [Prisma Schema](../prisma/schema.prisma)

---

**Implementado em:** Outubro 2024  
**Versão:** 1.0.0

