# ⚡ Setup Rápido - OAuth2 Revolut

Guia rápido para configurar OAuth2 com Revolut em **5 passos**.

## 📋 Pré-requisitos

- ✅ Backend com Prisma configurado
- ✅ Conta Revolut Business (Sandbox)
- ✅ Node.js 18+

## 🚀 Setup em 5 Passos

### 1️⃣ Obter Credenciais Revolut (5 min)

1. Aceda: https://developer.revolut.com/portal/
2. Crie uma aplicação OAuth2
3. Configure Redirect URI: `http://localhost:4000/auth/revolut/callback`
4. Copie:
   - Client ID
   - Client Secret

### 2️⃣ Configurar .env (2 min)

```bash
cd backend

# Gerar chave de encriptação
openssl rand -hex 32

# Editar .env
nano .env
```

Adicione:
```env
# OBRIGATÓRIO
ENCRYPTION_KEY=<cole_a_chave_gerada_acima>

# Revolut OAuth2
REVOLUT_CLIENT_ID=seu_client_id_aqui
REVOLUT_CLIENT_SECRET=seu_client_secret_aqui
REVOLUT_REDIRECT_URI=http://localhost:4000/auth/revolut/callback

# Sandbox (desenvolvimento)
REVOLUT_API_BASE=https://sandbox-b2b.revolut.com/api/1.0
REVOLUT_AUTH_URL=https://sandbox-business.revolut.com
```

### 3️⃣ Iniciar Backend (1 min)

```bash
npm run start:dev
```

Verificar:
```bash
curl http://localhost:4000/health/detailed
```

### 4️⃣ Conectar Revolut (2 min)

**Obter userId de um user do seed:**
```bash
npm run prisma:studio
# Abrir http://localhost:5555
# Copiar ID de um user (ex: clxxx...)
```

**Iniciar OAuth2 flow:**
```
Abrir no browser:
http://localhost:4000/auth/revolut?userId=<COLE_O_USER_ID>
```

**O que acontece:**
1. Redireciona para Revolut
2. Faça login no sandbox Revolut
3. Autorize a aplicação
4. É redirecionado de volta com sucesso

### 5️⃣ Testar Endpoints (2 min)

```bash
# Guardar userId
USER_ID="<seu_user_id>"

# Verificar status
curl "http://localhost:4000/auth/revolut/status?userId=$USER_ID"

# Listar contas
curl -H "X-User-Id: $USER_ID" http://localhost:4000/api/accounts

# Listar transações
curl -H "X-User-Id: $USER_ID" http://localhost:4000/api/transactions
```

## ✅ Verificação

Se tudo estiver OK, verá:

```json
{
  "success": true,
  "data": [...],
  "syncedAt": "..."
}
```

## 🎉 Pronto!

OAuth2 está funcionando! Agora pode:

1. ✅ Conectar usuários à Revolut
2. ✅ Listar contas automaticamente
3. ✅ Sincronizar transações
4. ✅ Tokens com refresh automático
5. ✅ Tudo encriptado e seguro

## 📚 Próximos Passos

- Ler [docs/REVOLUT_OAUTH_GUIDE.md](./docs/REVOLUT_OAUTH_GUIDE.md)
- Ver [docs/API_ENDPOINTS.md](./docs/API_ENDPOINTS.md)
- Integrar com frontend

## 🆘 Problemas?

### "ENCRYPTION_KEY não configurada"
```bash
openssl rand -hex 32
# Adicionar ao .env
```

### "Invalid redirect URI"
Verificar se URI no `.env` corresponde ao configurado no portal Revolut.

### "Usuário não encontrado"
```bash
# Ver users disponíveis
npm run prisma:studio
```

---

**Tempo total:** ~15 minutos  
**Dificuldade:** ⭐⭐⭐☆☆

