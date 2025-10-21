# ⚙️ Instruções para Configurar o .env

## ✅ Arquivo `.env` Criado!

O arquivo `.env` foi criado em `/backend/.env` com todas as variáveis necessárias.

---

## ⚠️ ATENÇÃO: Configure a DATABASE_URL

O servidor **NÃO VAI INICIAR** até você configurar uma `DATABASE_URL` válida!

### Passo 1: Obter DATABASE_URL do Supabase

1. Acesse seu projeto no [Supabase](https://supabase.com/dashboard)
2. Vá em **Settings** → **Database**
3. Na seção **Connection String**, copie a **Connection Pooling** (Transaction Mode)
4. Exemplo:
   ```
   postgresql://postgres.xxxxx:SUA_PASSWORD@aws-0-eu-central-1.pooler.supabase.com:6543/postgres?pgbouncer=true
   ```

### Passo 2: Atualizar o .env

Abra `/backend/.env` e substitua a linha:
```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/areluna_banking?schema=public
```

Por sua URL real do Supabase:
```env
DATABASE_URL=postgresql://postgres.xxxxx:SUA_PASSWORD@aws-0-eu-central-1.pooler.supabase.com:6543/postgres?pgbouncer=true
```

---

## 🔐 Variáveis Já Configuradas

Estas variáveis já estão prontas para uso (foram geradas automaticamente):

### ✅ JWT Authentication
```env
JWT_SECRET=HhB3QDcKCWBbxbbDjH/qL28722cisXhmTUSHcS+/JPM=
JWT_EXPIRES_IN=1d
JWT_REFRESH_EXPIRES_IN=7d
```

### ✅ Encryption (AES-256)
```env
ENCRYPTION_KEY=ff0059279079f636ac501ebc246fddedacdb5e727819705c693f39ff85331de4
```

### ✅ Servidor
```env
PORT=4000
NODE_ENV=development
```

---

## 📋 Após Configurar DATABASE_URL

Execute os seguintes comandos:

### 1. Gerar Cliente Prisma
```bash
cd backend
npm run prisma:generate
```

### 2. Executar Migrations
```bash
npm run prisma:migrate:deploy
```

### 3. Popular Banco com Dados de Teste (Opcional)
```bash
npm run prisma:seed
```

### 4. Iniciar Servidor
```bash
npm run start:dev
```

### 5. Testar API
```bash
# Abrir no navegador:
http://localhost:4000/health

# Ou via curl:
curl http://localhost:4000/health
# Deve retornar: "ok"
```

---

## 🧪 Testar Autenticação JWT

### Opção 1: Usar Página de Testes
Abra no navegador:
```
file:///Users/dr.saraiva/Documents/TRAe-Projects/Grupo AreLuna/Areluna-banking-solution/backend/test-jwt.html
```

### Opção 2: Usar curl

**Register:**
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

**Login:**
```bash
curl -X POST http://localhost:4000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "teste@test.com",
    "password": "password123"
  }'
```

**Acessar Endpoint Protegido:**
```bash
# Copiar o accessToken da resposta do login
TOKEN="eyJhbGc..."

curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:4000/auth/me
```

---

## 🔄 Resolução de Problemas

### Erro: "Error: ENCRYPTION_KEY não configurada"
✅ **RESOLVIDO** - ENCRYPTION_KEY já está no `.env`

### Erro: "PrismaClientInitializationError"
Significa que a `DATABASE_URL` está incorreta ou o banco não está acessível.

**Solução:**
1. Verificar se a URL está correta
2. Verificar se o banco de dados existe no Supabase
3. Testar conexão:
   ```bash
   npm run prisma:studio
   ```

### Erro: "Table 'users' does not exist"
Significa que as migrations não foram executadas.

**Solução:**
```bash
npm run prisma:migrate:deploy
npm run prisma:seed
```

### Servidor não inicia
1. Verificar se a porta 4000 está livre:
   ```bash
   lsof -i :4000
   ```
2. Se estiver ocupada, matar o processo:
   ```bash
   kill -9 <PID>
   ```
3. Ou mudar a porta no `.env`:
   ```env
   PORT=4001
   ```

---

## 📊 Status das Variáveis

| Variável | Status | Descrição |
|----------|--------|-----------|
| `DATABASE_URL` | ⚠️ **REQUER CONFIGURAÇÃO** | URL do Supabase |
| `JWT_SECRET` | ✅ Configurado | Gerado automaticamente |
| `JWT_EXPIRES_IN` | ✅ Configurado | 1 dia |
| `JWT_REFRESH_EXPIRES_IN` | ✅ Configurado | 7 dias |
| `ENCRYPTION_KEY` | ✅ Configurado | Gerado automaticamente |
| `PORT` | ✅ Configurado | 4000 |
| `NODE_ENV` | ✅ Configurado | development |
| `REVOLUT_*` | ⏳ Opcional | Para OAuth2 Revolut |
| `CORS_ORIGIN` | ✅ Configurado | localhost:3000 |

---

## 🚀 Checklist Rápido

- [x] Arquivo `.env` criado
- [x] `JWT_SECRET` gerado
- [x] `ENCRYPTION_KEY` gerado
- [ ] **`DATABASE_URL` configurado** ⚠️
- [ ] Migrations executadas
- [ ] Seed executado
- [ ] Servidor iniciado
- [ ] Teste de health check
- [ ] Teste de register/login

---

## 📚 Documentação Completa

- [JWT Auth Setup](./JWT_AUTH_SETUP.md) - Setup rápido em 3 passos
- [JWT Auth Guide](./docs/JWT_AUTH_GUIDE.md) - Guia completo
- [Test Report](./TESTE_REPORT.md) - Relatório de testes
- [Página de Testes](./test-jwt.html) - UI para testar endpoints

---

**Próximo passo:** Configure a `DATABASE_URL` no arquivo `.env` e execute os comandos acima! 🎯

