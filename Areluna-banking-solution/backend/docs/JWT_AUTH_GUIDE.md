# 🔐 Guia de Autenticação JWT - LunaBotBank

Este guia explica como usar o sistema de autenticação JWT implementado no backend.

## 📋 Visão Geral

O sistema usa **JSON Web Tokens (JWT)** com **Passport.js** para autenticar usuários. Todas as rotas são protegidas por padrão, exceto aquelas marcadas com `@Public()`.

## 🔑 Fluxo de Autenticação

```
1. Register/Login → 2. Recebe JWT → 3. Usa JWT no header → 4. Acesso concedido
```

## 🚀 Endpoints de Autenticação

### POST /auth/register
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

**Validações:**
- Email válido
- Password mínimo 8 caracteres
- Email único

---

### POST /auth/login
Faz login de um usuário.

**Request:**
```json
{
  "email": "usuario@example.com",
  "password": "senhaSegura123"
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

### POST /auth/refresh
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

### POST /auth/logout
Faz logout do usuário (revoga refresh tokens).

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

### GET /auth/me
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

### GET /auth/profile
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

## 🔒 Como Usar JWT

### 1. Registrar Usuário

```bash
curl -X POST http://localhost:4000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "teste@example.com",
    "password": "senhaSegura123",
    "firstName": "Teste",
    "lastName": "User"
  }'
```

### 2. Salvar Token

```javascript
// Frontend
const { accessToken, refreshToken } = response.data;
localStorage.setItem('accessToken', accessToken);
localStorage.setItem('refreshToken', refreshToken);
```

### 3. Usar Token em Requests

```bash
curl -H "Authorization: Bearer <ACCESS_TOKEN>" \
  http://localhost:4000/auth/me
```

```javascript
// Frontend (axios)
axios.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
```

### 4. Renovar Token Expirado

```bash
curl -X POST http://localhost:4000/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{"refreshToken": "<REFRESH_TOKEN>"}'
```

## 🛡️ Guards e Decorators

### JwtAuthGuard (Global)

Aplicado globalmente a todas as rotas. Valida JWT automaticamente.

```typescript
// Não precisa adicionar em controllers
// Já está ativo em todas as rotas!
```

### @Public() Decorator

Marca rotas como públicas (não requerem autenticação).

```typescript
@Public()
@Get('health')
getHealth() {
  return 'ok';
}
```

### @GetUser() Decorator

Injeta o usuário autenticado do JWT.

```typescript
@Get('profile')
getProfile(@GetUser() user: AuthenticatedUser) {
  return { user };
}
```

### @GetUserId() Decorator

Injeta apenas o userId.

```typescript
@Get('settings')
getSettings(@GetUserId() userId: string) {
  return this.settingsService.getByUserId(userId);
}
```

## 💻 Exemplos de Código

### Controller Protegido

```typescript
import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from './auth/jwt/jwt-auth.guard';
import { GetUser, AuthenticatedUser } from './auth/decorators/current-user.decorator';

@Controller('api/protected')
// Não precisa @UseGuards(JwtAuthGuard) - já é global!
export class ProtectedController {
  @Get()
  getProtectedData(@GetUser() user: AuthenticatedUser) {
    return {
      message: 'Dados protegidos',
      user: user.email,
    };
  }
}
```

### Controller Público

```typescript
import { Controller, Get } from '@nestjs/common';
import { Public } from './auth/decorators/public.decorator';

@Controller('public')
@Public() // Toda a classe é pública
export class PublicController {
  @Get()
  getPublicData() {
    return { message: 'Dados públicos' };
  }
}
```

### Middleware com JWT

```typescript
import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    // req.user está disponível após JwtAuthGuard
    const user = req.user;
    console.log(`${user?.email} acessou ${req.path}`);
    next();
  }
}
```

## 🔐 Segurança

### JWT Secret

Gere uma chave forte:
```bash
openssl rand -base64 32
```

Adicione ao `.env`:
```env
JWT_SECRET=<chave_gerada>
JWT_EXPIRES_IN=1d
JWT_REFRESH_EXPIRES_IN=7d
```

### Hash de Passwords

Passwords são hashadas com bcrypt (10 rounds):
```typescript
// Automático no AuthService
const hash = await bcrypt.hash(password, 10);
```

### Refresh Tokens

Refresh tokens são salvos na tabela `user_sessions`:
- Podem ser revogados individualmente
- Expiram em 7 dias (configurável)
- Verificados antes de gerar novo access token

## 📊 Tabelas Usadas

### users
Armazena usuários e credenciais.

### user_sessions
Armazena refresh tokens ativos.

### audit_logs
Registra login, logout, register.

## 🚨 Códigos de Erro

| Código | Erro | Descrição |
|--------|------|-----------|
| 401 | Unauthorized | Token inválido ou expirado |
| 401 | Unauthorized | Credenciais inválidas |
| 409 | Conflict | Email já registado |
| 400 | Bad Request | Dados inválidos |

**Exemplos de erros:**
```json
{
  "statusCode": 401,
  "message": "Não autenticado",
  "error": "Unauthorized"
}
```

```json
{
  "statusCode": 409,
  "message": "Email já registado",
  "error": "Conflict"
}
```

## 🧪 Testar Localmente

### 1. Registrar Usuário

```bash
curl -X POST http://localhost:4000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "teste@test.com",
    "password": "password123",
    "firstName": "Test",
    "lastName": "User"
  }'
```

Resposta:
```json
{
  "accessToken": "eyJhbGc...",
  "refreshToken": "eyJhbGc...",
  "expiresIn": 86400,
  "user": { ... }
}
```

### 2. Fazer Login

```bash
curl -X POST http://localhost:4000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "teste@test.com",
    "password": "password123"
  }'
```

### 3. Acessar Rota Protegida

```bash
TOKEN="eyJhbGc..."

curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:4000/auth/me
```

### 4. Renovar Token

```bash
REFRESH="eyJhbGc..."

curl -X POST http://localhost:4000/auth/refresh \
  -H "Content-Type: application/json" \
  -d "{\"refreshToken\": \"$REFRESH\"}"
```

### 5. Logout

```bash
curl -X POST http://localhost:4000/auth/logout \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"refreshToken\": \"$REFRESH\"}"
```

## 🔄 Integração com Frontend

### React/Next.js

```typescript
// api/auth.ts
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:4000',
});

// Interceptor para adicionar token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor para renovar token expirado
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      const refreshToken = localStorage.getItem('refreshToken');
      if (refreshToken) {
        try {
          const { data } = await axios.post(
            'http://localhost:4000/auth/refresh',
            { refreshToken }
          );
          localStorage.setItem('accessToken', data.accessToken);
          // Retry request original
          error.config.headers.Authorization = `Bearer ${data.accessToken}`;
          return axios(error.config);
        } catch {
          // Refresh falhou, redirecionar para login
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

// Funções de autenticação
export const register = (data) => api.post('/auth/register', data);
export const login = (data) => api.post('/auth/login', data);
export const logout = () => api.post('/auth/logout');
export const getMe = () => api.get('/auth/me');
export const getProfile = () => api.get('/auth/profile');
```

## 📚 Recursos

- [JWT.io](https://jwt.io/) - Debug de tokens
- [Passport.js Docs](https://www.passportjs.org/)
- [NestJS Auth](https://docs.nestjs.com/security/authentication)

---

**Implementado em:** Outubro 2024  
**Versão:** 1.0.0

