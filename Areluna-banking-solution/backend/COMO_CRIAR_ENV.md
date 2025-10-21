# 🚀 Como Criar o Arquivo .env

## ⚠️ IMPORTANTE: O arquivo `.env` está no .gitignore

Por segurança, o arquivo `.env` **não é versionado no Git**. Você precisa criá-lo manualmente.

---

## 📝 Passo 1: Criar o Arquivo

### Opção A: Via Terminal
```bash
cd backend
cp .env.production .env
```

### Opção B: Via Editor
1. Abra o VSCode/Cursor
2. Crie um novo arquivo chamado `.env` em `backend/`
3. Copie o conteúdo do template abaixo

---

## 📋 Template Completo do .env

```env
# ==========================================
# SERVIDOR
# ==========================================
PORT=4000
NODE_ENV=development

# ==========================================
# BASE DE DADOS (PostgreSQL via Supabase)
# ==========================================
# ⚠️ SUBSTITUA COM SUA DATABASE_URL REAL DO SUPABASE
DATABASE_URL=postgresql://postgres.xxxxx:SUA_PASSWORD@aws-0-eu-central-1.pooler.supabase.com:6543/postgres?pgbouncer=true

# ==========================================
# JWT AUTHENTICATION
# ==========================================
JWT_SECRET=HhB3QDcKCWBbxbbDjH/qL28722cisXhmTUSHcS+/JPM=
JWT_EXPIRES_IN=1d
JWT_REFRESH_EXPIRES_IN=7d

# ==========================================
# ENCRYPTION (AES-256-CBC)
# ==========================================
ENCRYPTION_KEY=ff0059279079f636ac501ebc246fddedacdb5e727819705c693f39ff85331de4

# ==========================================
# REVOLUT BUSINESS API - OAuth2 (Opcional)
# ==========================================
REVOLUT_CLIENT_ID=seu-client-id-aqui
REVOLUT_CLIENT_SECRET=seu-client-secret-aqui
REVOLUT_REDIRECT_URI=http://localhost:4000/auth/revolut/callback
REVOLUT_API_BASE=https://sandbox-b2b.revolut.com/api/1.0
REVOLUT_AUTH_URL=https://sandbox-business.revolut.com

# ==========================================
# CORS
# ==========================================
CORS_ORIGIN=http://localhost:3000
```

---

## 🔑 Passo 2: Obter DATABASE_URL do Supabase

### 1. Acesse seu projeto no Supabase
https://supabase.com/dashboard

### 2. Vá em Settings → Database

### 3. Na seção "Connection String", clique em "Connection Pooling"

### 4. Modo: **Transaction**

### 5. Copie a URL que aparece:
```
postgresql://postgres.xxxxx:[YOUR-PASSWORD]@aws-0-eu-central-1.pooler.supabase.com:6543/postgres?pgbouncer=true
```

### 6. Substitua `[YOUR-PASSWORD]` pela senha do seu projeto

### 7. Cole no seu `.env`:
```env
DATABASE_URL=postgresql://postgres.xxxxx:suasenha123@aws-0-eu-central-1.pooler.supabase.com:6543/postgres?pgbouncer=true
```

---

## ✅ Passo 3: Verificar o .env

```bash
cd backend

# Ver se o arquivo existe
ls -la .env

# Ver o conteúdo (mascarar senha!)
cat .env
```

---

## 🚀 Passo 4: Executar Migrations

Após configurar a `DATABASE_URL`:

```bash
# Gerar cliente Prisma
npm run prisma:generate

# Executar migrations
npm run prisma:migrate:deploy

# Popular com dados de teste (opcional)
npm run prisma:seed
```

---

## 🎯 Passo 5: Iniciar o Servidor

```bash
npm run start:dev
```

Deve aparecer no terminal:
```
[Nest] LOG [NestFactory] Starting Nest application...
[Nest] LOG [EncryptionService] ✅ EncryptionService inicializado
[Nest] LOG [JwtStrategy] ✅ JwtStrategy inicializada
[Nest] LOG [PrismaService] ✅ Prisma conectado à base de dados com sucesso
[Nest] LOG [NestApplication] Nest application successfully started
```

---

## 🧪 Passo 6: Testar

### Via curl:
```bash
curl http://localhost:4000/health
# Resposta: "ok"

curl http://localhost:4000/health/detailed
# Resposta: JSON com stats
```

### Via Navegador:
```
http://localhost:4000/health
```

### Via Página de Testes:
Abra o arquivo `backend/test-jwt.html` no navegador.

---

## ⚠️ Resolução de Problemas

### Erro: "ENCRYPTION_KEY não configurada"
✅ **RESOLVIDO** - ENCRYPTION_KEY já está no template

### Erro: "JWT_SECRET não configurada"  
✅ **RESOLVIDO** - JWT_SECRET já está no template

### Erro: "PrismaClientInitializationError"
❌ **DATABASE_URL incorreta ou banco inacessível**

**Soluções:**
1. Verificar se a URL está correta
2. Verificar se a senha está correta
3. Verificar se o projeto Supabase está ativo
4. Testar conexão:
   ```bash
   npm run prisma:studio
   ```

### Erro: "Table 'users' does not exist"
❌ **Migrations não foram executadas**

**Solução:**
```bash
npm run prisma:migrate:deploy
npm run prisma:seed
```

### Servidor não inicia na porta 4000
❌ **Porta ocupada**

**Solução:**
```bash
# Ver qual processo está usando
lsof -i :4000

# Matar processo
kill -9 <PID>

# Ou mudar porta no .env
PORT=4001
```

---

## 📊 Checklist

- [ ] Arquivo `.env` criado em `backend/`
- [ ] `DATABASE_URL` configurada com URL real do Supabase
- [ ] `JWT_SECRET` presente (já gerado)
- [ ] `ENCRYPTION_KEY` presente (já gerado)
- [ ] Executado `npm run prisma:generate`
- [ ] Executado `npm run prisma:migrate:deploy`
- [ ] Executado `npm run prisma:seed` (opcional)
- [ ] Servidor iniciado com `npm run start:dev`
- [ ] Teste de health check funcionando
- [ ] Teste de register/login funcionando

---

## 🎯 Resumo

### Variáveis Obrigatórias:
- ✅ `DATABASE_URL` - **VOCÊ PRECISA CONFIGURAR**
- ✅ `JWT_SECRET` - Já gerado
- ✅ `ENCRYPTION_KEY` - Já gerado
- ✅ `PORT` - Configurado (4000)

### Variáveis Opcionais:
- ⏳ `REVOLUT_*` - Apenas se for usar OAuth2 Revolut
- ✅ `CORS_ORIGIN` - Configurado (localhost:3000)

---

**Próximo passo:** Configure sua `DATABASE_URL` e execute o servidor! 🚀

