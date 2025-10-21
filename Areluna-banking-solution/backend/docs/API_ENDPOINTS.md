# 📡 API Endpoints - LunaBotBank Backend

Documentação completa de todos os endpoints da API.

## 🔓 Endpoints Públicos

Não requerem autenticação JWT.

### Health Checks

#### GET /health
Status básico da API.

**Response:**
```json
"ok"
```

---

#### GET /health/database
Status da conexão com a base de dados.

**Response:**
```json
{
  "status": "healthy",
  "database": "connected",
  "timestamp": "2024-10-21T12:00:00.000Z"
}
```

---

#### GET /health/detailed
Status detalhado com estatísticas.

**Response:**
```json
{
  "status": "healthy",
  "checks": {
    "api": "ok",
    "database": "connected"
  },
  "stats": {
    "users": 3,
    "accounts": 3,
    "transactions": 6
  },
  "environment": "development",
  "timestamp": "2024-10-21T12:00:00.000Z",
  "version": "1.0.0"
}
```

---

### Autenticação JWT

#### POST /auth/register
Registra um novo usuário.

**Request:**
```json
{
  "email": "usuario@example.com",
  "password": "senhaSegura123",
  "firstName": "João",
  "lastName": "Silva"
}
```

**Response:**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
  "expiresIn": 86400,
  "user": {
    "id": "clxxx...",
    "email": "usuario@example.com",
    "firstName": "João",
    "lastName": "Silva",
    "role": "OPERADOR"
  }
}
```

---

#### POST /auth/login
Faz login de um usuário.

**Request:**
```json
{
  "email": "usuario@example.com",
  "password": "senhaSegura123"
}
```

**Response:** (igual ao register)

---

#### POST /auth/refresh
Renova o access token usando refresh token.

**Request:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

**Response:**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
  "expiresIn": 86400,
  "user": { ... }
}
```

---

### OAuth2 Revolut

#### GET /auth/revolut
Inicia o fluxo OAuth2 com Revolut.

**Query Params:**
- `userId` (required) - ID do usuário

**Response:**  
Redireciona para consent screen da Revolut.

---

#### GET /auth/revolut/callback
Callback automático do OAuth2.

**Query Params:**
- `code` (required) - Authorization code
- `state` (required) - CSRF state

**Response:**  
Redireciona para frontend com status.

---

#### GET /auth/revolut/status
Obtém status da conexão Revolut.

**Query Params:**
- `userId` (required)

**Response:**
```json
{
  "connected": true,
  "expiresAt": "2025-01-21T12:00:00.000Z",
  "willExpire": false,
  "daysUntilExpiry": 89
}
```

---

#### DELETE /auth/revolut/disconnect
Desconecta conta Revolut.

**Query Params:**
- `userId` (required)

**Response:**
```json
{
  "success": true,
  "message": "Revolut desconectado com sucesso"
}
```

---

#### GET /auth/revolut/refresh
Força refresh do token Revolut.

**Query Params:**
- `userId` (required)

**Response:**
```json
{
  "success": true,
  "message": "Token renovado com sucesso",
  "expiresAt": "2025-01-21T12:00:00.000Z"
}
```

---

## 🔒 Endpoints Protegidos

Requerem `Authorization: Bearer <token>` no header.

### Autenticação (protegidos)

#### POST /auth/logout
Faz logout do usuário.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request (opcional):**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

**Response:**
```json
{
  "message": "Logout realizado com sucesso"
}
```

---

#### GET /auth/me
Obtém informações do usuário autenticado.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:**
```json
{
  "success": true,
  "user": {
    "userId": "clxxx...",
    "email": "usuario@example.com",
    "firstName": "João",
    "lastName": "Silva",
    "role": "OPERADOR",
    "status": "ACTIVE",
    "emailVerified": false,
    "twoFactorEnabled": false
  }
}
```

---

#### GET /auth/profile
Obtém perfil completo do usuário.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:**
```json
{
  "success": true,
  "user": {
    "id": "clxxx...",
    "email": "usuario@example.com",
    "firstName": "João",
    "lastName": "Silva",
    "role": "OPERADOR",
    "status": "ACTIVE",
    "emailVerified": false,
    "emailVerifiedAt": null,
    "twoFactorEnabled": false,
    "lastLoginAt": "2024-10-21T12:00:00.000Z",
    "createdAt": "2024-10-20T10:00:00.000Z",
    "updatedAt": "2024-10-21T12:00:00.000Z"
  }
}
```

---

### Contas Revolut

#### GET /api/accounts
Lista todas as contas (sincroniza com Revolut).

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:**
```json
{
  "success": true,
  "accounts": [
    {
      "id": "acc_xxx",
      "name": "EUR Main",
      "currency": "EUR",
      "balance": 10000.50,
      "state": "active",
      "createdAt": "2024-10-01T00:00:00.000Z"
    }
  ],
  "syncedAt": "2024-10-21T12:00:00.000Z"
}
```

---

#### GET /api/accounts/:id
Obtém detalhes de uma conta específica.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:**
```json
{
  "success": true,
  "account": {
    "id": "acc_xxx",
    "revolutId": "xxx-xxx",
    "name": "EUR Main",
    "currency": "EUR",
    "balance": 10000.50,
    "state": "active",
    "createdAt": "2024-10-01T00:00:00.000Z",
    "updatedAt": "2024-10-21T12:00:00.000Z"
  }
}
```

---

#### GET /api/accounts/:id/balance
Obtém saldo atualizado de uma conta.

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:**
```json
{
  "success": true,
  "balance": {
    "amount": 10000.50,
    "currency": "EUR",
    "updatedAt": "2024-10-21T12:00:00.000Z"
  }
}
```

---

### Transações Revolut

#### GET /api/transactions
Lista transações (sincroniza com Revolut).

**Headers:**
```
Authorization: Bearer <access_token>
```

**Query Params:**
- `accountId` (optional) - Filtrar por conta
- `from` (optional) - Data inicial (ISO 8601)
- `to` (optional) - Data final (ISO 8601)
- `limit` (optional) - Limite de resultados (default: 100)

**Response:**
```json
{
  "success": true,
  "transactions": [
    {
      "id": "tx_xxx",
      "accountId": "acc_xxx",
      "amount": -50.00,
      "currency": "EUR",
      "description": "Payment to Supplier",
      "type": "payment",
      "state": "completed",
      "createdAt": "2024-10-20T15:30:00.000Z"
    }
  ],
  "syncedAt": "2024-10-21T12:00:00.000Z",
  "count": 1
}
```

---

#### GET /api/transactions/local
Lista transações da base de dados local (sem sync).

**Headers:**
```
Authorization: Bearer <access_token>
```

**Query Params:** (mesmos do endpoint anterior)

**Response:** (mesmo formato)

---

## 🚧 Futuros Endpoints

### Pagamentos

#### POST /api/payments
Cria um pagamento Revolut.

**Planejado para:** Próxima versão

---

### Transferências

#### POST /api/transfers
Cria uma transferência entre contas.

**Planejado para:** Próxima versão

---

### Câmbio

#### GET /api/exchange/rates
Obtém taxas de câmbio.

**Planejado para:** Próxima versão

---

### Webhooks

#### POST /webhooks/revolut
Recebe webhooks da Revolut.

**Planejado para:** Próxima versão

---

## 📊 Códigos de Status HTTP

| Código | Significado |
|--------|-------------|
| 200 | OK - Sucesso |
| 201 | Created - Recurso criado |
| 400 | Bad Request - Dados inválidos |
| 401 | Unauthorized - Não autenticado |
| 403 | Forbidden - Sem permissão |
| 404 | Not Found - Recurso não encontrado |
| 409 | Conflict - Conflito (ex: email já existe) |
| 500 | Internal Server Error - Erro no servidor |

---

## 🔐 Autenticação

### JWT
Todos os endpoints protegidos requerem header:
```
Authorization: Bearer <access_token>
```

### Renovar Token
Quando receber `401 Unauthorized`, use o refresh token:
```bash
POST /auth/refresh
{
  "refreshToken": "eyJ..."
}
```

---

## 📚 Documentação Relacionada

- [Guia JWT](./JWT_AUTH_GUIDE.md)
- [Guia OAuth2 Revolut](./REVOLUT_OAUTH_GUIDE.md)
- [Exemplos de Código](./PRISMA_SERVICE_EXAMPLES.md)

---

**Atualizado em:** Outubro 2024  
**Versão da API:** 1.0.0
