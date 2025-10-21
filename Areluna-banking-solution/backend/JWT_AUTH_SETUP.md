# ⚡ Setup Rápido - Autenticação JWT

Guia rápido para testar o sistema de autenticação JWT em **3 passos**.

## 🔧 1. Configurar JWT_SECRET (.env)

```bash
# Gerar chave secreta
openssl rand -base64 32

# Adicionar ao .env
echo "JWT_SECRET=<sua_chave_aqui>" >> .env
echo "JWT_EXPIRES_IN=1d" >> .env
echo "JWT_REFRESH_EXPIRES_IN=7d" >> .env
```

## 🚀 2. Iniciar Backend

```bash
npm install  # Instalar novas dependências (JWT, Passport)
npm run start:dev
```

## 🧪 3. Testar Autenticação

### Registrar Usuário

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

**Resposta:**
```json
{
  "accessToken": "eyJhbGc...",
  "refreshToken": "eyJhbGc...",
  "expiresIn": 86400,
  "user": {
    "id": "clxxx...",
    "email": "teste@test.com",
    "firstName": "Test",
    "lastName": "User",
    "role": "OPERADOR"
  }
}
```

### Salvar Token

```bash
# Copiar o accessToken da resposta
export TOKEN="eyJhbGc..."
```

### Acessar Rota Protegida

```bash
# Ver perfil (requer autenticação)
curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:4000/auth/me
```

**Resposta:**
```json
{
  "success": true,
  "user": {
    "userId": "clxxx...",
    "email": "teste@test.com",
    "firstName": "Test",
    "lastName": "User",
    "role": "OPERADOR",
    "status": "ACTIVE",
    "emailVerified": false
  }
}
```

## ✅ Pronto!

Agora todas as rotas estão protegidas por padrão:
- ✅ JWT valida automaticamente
- ✅ Rotas públicas marcadas com `@Public()`
- ✅ Usuário disponível em `@GetUser()`

## 📚 Endpoints Disponíveis

### Públicos (não requerem token)
- `POST /auth/register` - Registar
- `POST /auth/login` - Login
- `POST /auth/refresh` - Renovar token
- `GET /health` - Health checks
- `GET /auth/revolut/*` - OAuth Revolut

### Protegidos (requerem token)
- `GET /auth/me` - Info do usuário
- `GET /auth/profile` - Perfil completo
- `POST /auth/logout` - Logout
- `GET /api/accounts` - Contas
- `GET /api/transactions` - Transações

## 🔄 Fazer Login

```bash
curl -X POST http://localhost:4000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "teste@test.com",
    "password": "password123"
  }'
```

## 🚪 Fazer Logout

```bash
curl -X POST http://localhost:4000/auth/logout \
  -H "Authorization: Bearer $TOKEN"
```

## 📖 Documentação Completa

Ver: [docs/JWT_AUTH_GUIDE.md](./docs/JWT_AUTH_GUIDE.md)

---

**Tempo total:** ~5 minutos  
**Dificuldade:** ⭐⭐☆☆☆

